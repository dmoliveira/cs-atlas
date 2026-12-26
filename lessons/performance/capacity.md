# How long will a queue take to recover after an enrollment rush?

A course site accepts eighty submissions per second for five seconds. Its workers complete sixty per second. After the rush, arrivals drop to fifty per second. A team member expects the extra hundred submissions to drain in less than two seconds because the workers handle sixty each second. Which jobs will occupy those workers after the rush ends?

## Compare rates at the same boundary

Let λ denote the rate of incoming jobs and μ the maximum sustained completion rate at a stage. For a single work-conserving stage in a continuous fluid model, backlog grows at λ − μ while arrivals exceed service. When the queue is nonempty and arrivals fall below capacity, it drains at μ − λ. Once empty, throughput follows the offered rate until another burst begins.

In a constant interval of duration Δt, ignoring discrete service boundaries and assuming no rejections, use the following update for the queued workload measured in jobs.

~~~text
next backlog = max(0, current backlog + (λ − μ)Δt)
~~~

An empty system cannot accumulate negative work. Unused service before a burst is not credit that can be spent after it. For a full queue of Q extra jobs and a steady post-burst rate below capacity, the estimated recovery time is Q/(μ − λ). The initial hundred-job backlog needs ten seconds to drain because fifty of the sixty available completions per second are already needed by continuing arrivals.

This estimate assumes a constant effective capacity and comparable work per job. If submissions differ greatly in processing time, count remaining service demand in seconds of work or classify requests by type before combining them.

## Locate the limiting resource

A request may need several resources. Suppose two processors together provide two processor-seconds of work per elapsed second. Each job consumes 20 ms of processor work. The processor capacity is 2/0.020 = 100 jobs per second. A separate serialized database stage needs 15 ms per job, so its ideal capacity is about 66.7 per second. If every job visits both stages, the second stage limits sustained completions.

The utilization ratio λ/μ expresses the offered load relative to capacity in this model. At a sustained 50 jobs per second the database needs 75 percent of its capacity. The unused 25 percent is headroom against variation. It cannot guarantee that every individual request starts immediately. Several may arrive together while the next service interval is occupied.

Adding a third processor would increase the processor limit to 150 but leave the database limit unchanged. Before purchasing more of a resource, measure its demand, queue lengths and busy periods. The limiting resource can move after an improvement or when the mix of incoming work changes.

## Trace a burst, a recovery and another burst

Start with zero backlog and constant capacity 60 jobs per second. Rates are piecewise constant. Use the fluid model and calculate both the backlog change that would occur while busy and the actual end value after clamping at zero.

| Interval | Arrival rate | Busy change | Start | End |
| --- | --- | --- | --- | --- |
| 0 to 5 s | 80/s | +100 | 0 | 100 |
| 5 to 9 s | 50/s | −40 | 100 | 60 |
| 9 to 11 s | 90/s | +60 | 60 | 120 |
| 11 to 15 s | 40/s | −80 | 120 | 40 |
| 15 to 20 s | 40/s | −100 | 40 | 0 |

The peak backlog is 120 at time eleven. At a net drain of twenty per second, those jobs disappear after six seconds, at time seventeen. The last three seconds have spare capacity. If the waiting buffer held only a hundred job units, this trace would require a policy for the excess demand near the second peak.

## The denominator in recovery time

A service holds 150 queued jobs. Capacity is 75 jobs per second and new work arrives steadily at 60 per second.

1. Both rates are expressed in jobs per second and can be subtracted.
2. Since the service completes 75 jobs per second, the backlog reaches zero after 150/75 = 2 seconds.
3. The queue is therefore empty before the next burst at time five.

### Feedback

1. The two rates describe the same type of job at one boundary. Their difference measures the available drain rate.
2. **First error.** New work continues during recovery. Only fifteen completions per second reduce the backlog, so recovery takes ten seconds.
3. After five seconds, 150 − 5 × 15 = 75 jobs remain. The next burst begins with a partially occupied buffer.

## Size a worker pool for a recovery target

Each identical worker sustains 25 jobs per second. For eight seconds a burst offers 140 jobs per second. The normal arrival rate afterward is 80. Starting empty, choose the smallest integer worker count that keeps peak backlog at or below 150 and clears it within five seconds after the burst. Assume perfect division of work with no other bottleneck.

### Hint

For each possible pool, compute the backlog at eight seconds and divide it by spare capacity at the normal rate. A pool whose normal capacity is insufficient cannot clear a positive backlog.

### Solution

Four workers supply 100 jobs per second. The burst accumulates (140 − 100) × 8 = 320 jobs, already above the limit. Fewer workers cannot improve this. Five workers supply 125 per second, giving a peak of (140 − 125) × 8 = 120 jobs.

After the burst the five-worker pool has 125 − 80 = 45 jobs per second of spare capacity. Recovery takes 120/45 ≈ 2.67 seconds, within the deadline. Five is therefore minimal for this model. A real deployment should test whether worker scaling remains close to linear and whether shared storage can support those rates.
