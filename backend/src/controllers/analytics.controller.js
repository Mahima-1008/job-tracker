import { Interview } from '../models/Interview.js';
import { JobApplication } from '../models/JobApplication.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function parseDateRange(fromStr, toStr) {
  let fromDate = null;
  let toDate = null;

  if (fromStr) {
    fromDate = new Date(fromStr);
    if (Number.isNaN(fromDate.getTime())) {
      throw new ApiError(400, 'Invalid "from" date');
    }
    fromDate.setUTCHours(0, 0, 0, 0);
  }

  if (toStr) {
    toDate = new Date(toStr);
    if (Number.isNaN(toDate.getTime())) {
      throw new ApiError(400, 'Invalid "to" date');
    }
    toDate.setUTCHours(23, 59, 59, 999);
  }

  if (fromDate && toDate && fromDate > toDate) {
    throw new ApiError(400, '"from" date must be before or equal to "to" date');
  }

  return { fromDate, toDate };
}

/**
 * GET /api/analytics/overview
 * Aggregates application & interview metrics strictly for req.user._id.
 */
export const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const { fromDate, toDate } = parseDateRange(req.query.from, req.query.to);

  const appMatch = { userId: req.user._id };
  const interviewMatch = { userId: req.user._id };

  if (fromDate || toDate) {
    appMatch.applicationDate = {};
    interviewMatch.interviewDate = {};
    if (fromDate) {
      appMatch.applicationDate.$gte = fromDate;
      interviewMatch.interviewDate.$gte = fromDate;
    }
    if (toDate) {
      appMatch.applicationDate.$lte = toDate;
      interviewMatch.interviewDate.$lte = toDate;
    }
  }

  const now = new Date();
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const [
    appAggregation,
    applicationsThisMonth,
    interviewsScheduled,
    distinctInterviewedAppIds,
  ] = await Promise.all([
    JobApplication.aggregate([
      { $match: appMatch },
      {
        $facet: {
          statusCounts: [
            { $group: { _id: '$status', count: { $sum: 1 } } },
          ],
          employmentTypeCounts: [
            { $group: { _id: '$employmentType', count: { $sum: 1 } } },
          ],
          byMonth: [
            {
              $group: {
                _id: {
                  year: { $year: '$applicationDate' },
                  month: { $month: '$applicationDate' },
                },
                total: { $sum: 1 },
                interviewed: {
                  $sum: {
                    $cond: [{ $in: ['$status', ['Interview', 'Offer']] }, 1, 0],
                  },
                },
                offers: {
                  $sum: {
                    $cond: [{ $eq: ['$status', 'Offer'] }, 1, 0],
                  },
                },
              },
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } },
          ],
        },
      },
    ]),
    JobApplication.countDocuments({
      ...appMatch,
      applicationDate: {
        ...(appMatch.applicationDate || {}),
        $gte:
          fromDate && fromDate > startOfMonth
            ? fromDate
            : startOfMonth,
      },
    }),
    Interview.countDocuments(interviewMatch),
    Interview.distinct('applicationId', interviewMatch),
  ]);

  const facets = appAggregation[0] || {
    statusCounts: [],
    employmentTypeCounts: [],
    byMonth: [],
  };

  const statusMap = {
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
    Withdrawn: 0,
  };

  let totalApplications = 0;
  for (const row of facets.statusCounts) {
    if (row._id in statusMap) {
      statusMap[row._id] = row.count;
    }
    totalApplications += row.count;
  }

  const offersReceived = statusMap.Offer;
  const rejections = statusMap.Rejected;
  const pendingApplications =
    statusMap.Applied + statusMap.Assessment + statusMap.Interview;

  const reachedInterviewCount = Math.min(
    totalApplications,
    Math.max(
      statusMap.Interview + statusMap.Offer,
      distinctInterviewedAppIds.length
    )
  );

  const interviewConversionRate =
    totalApplications > 0
      ? Math.round((reachedInterviewCount / totalApplications) * 1000) / 10
      : 0;

  const offerConversionRate =
    totalApplications > 0
      ? Math.round((offersReceived / totalApplications) * 1000) / 10
      : 0;

  const statusDistribution = Object.entries(statusMap)
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({ status, count }));

  const applicationsByEmploymentType = facets.employmentTypeCounts.map((row) => ({
    employmentType: row._id || 'Other',
    count: row.count,
  }));

  const applicationsByMonth = facets.byMonth.map((row) => {
    const year = row._id.year;
    const monthIdx = row._id.month - 1;
    const label = `${MONTH_NAMES[monthIdx] || 'M'} ${year}`;
    const conversionRate =
      row.total > 0 ? Math.round((row.interviewed / row.total) * 1000) / 10 : 0;

    return {
      month: `${year}-${String(row._id.month).padStart(2, '0')}`,
      label,
      total: row.total,
      interviewed: row.interviewed,
      offers: row.offers,
      conversionRate,
    };
  });

  const conversionFunnel = [
    { stage: 'Applied', count: totalApplications },
    {
      stage: 'Assessment',
      count: statusMap.Assessment + reachedInterviewCount,
    },
    { stage: 'Interview', count: reachedInterviewCount },
    { stage: 'Offer', count: offersReceived },
  ];

  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalApplications,
        applicationsThisMonth,
        interviewsScheduled,
        offersReceived,
        rejections,
        pendingApplications,
        interviewConversionRate,
        offerConversionRate,
      },
      statusDistribution,
      applicationsByMonth,
      applicationsByEmploymentType,
      conversionFunnel,
    },
  });
});
