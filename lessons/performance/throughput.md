# Can a faster service deliver more jobs while making each user wait longer?

A university print service adds workers and changes its queue policy. It now completes forty jobs per second instead of thirty. Students report longer waits. A dashboard shows that the room contains twice as many active and queued jobs as before. Which measurements could make these observations consistent, and how can you check them from a short event trace?

## Choose the boundary of the system

**Latency** measures elapsed time for one operation between specified endpoints. **Throughput** measures completed operations per unit time. For the printer, define arrival as admission to the queue and departure as the moment the final page reaches the output tray. Include waiting and service in the latency. An alternative measurement beginning when printing starts would exclude the queue and answer a different question.

Draw a horizontal bar for every admitted job from arrival to completion. Its length is the time that job spends inside the system. A vertical slice at time t crosses exactly the bars of jobs present at that instant. Call their number N(t). The area under this occupancy curve has units of job-seconds.

Suppose an observation window begins and ends empty. Summing bar lengths gives the same area as adding occupancy times duration over each interval. Divide that identity by the observation duration. The average number present equals the completion rate times the average time inside. This is a concrete finite-window illustration of **Little’s law**.

~~~text
mean occupancy = throughput × mean time in system
jobs = (jobs / second) × seconds
~~~

## Interpret the relation under real load

For a stable long-running system with consistent boundaries and finite averages, the corresponding long-run relationship lets you check whether measurements are compatible. At thirty jobs per second with six jobs present on average, mean time is 6/30 = 0.2 seconds. If occupancy rises to twelve at forty per second, mean time becomes 12/40 = 0.3 seconds. Throughput increased while latency also rose.

For a short window with work already present, some bars begin before the window. Other bars end after it. The observed area includes only their in-window portions. Averaging full lifetimes of completions alone can disagree with the measured occupancy. Retain entry and exit information or analyze a complete cohort for an exact check.

A growing queue deserves separate treatment. If fifty jobs arrive per second and forty finish, the arrival and departure rates differ. Dividing a single snapshot of queue length by the higher arrival rate does not predict an average wait in steady state. First check whether the backlog is stable and whether failed or canceled jobs leave through the same accounting boundary.

## Reconstruct occupancy from a trace

Jobs A, B and C enter at times 0, 1 and 2 seconds. They finish at 4, 3 and 6 respectively. The system contains no other work. Count the jobs present in each half-open interval. Treat arrivals and departures at the boundaries as instantaneous.

| Interval | Present jobs | Duration | Job-seconds |
| --- | --- | --- | --- |
| 0 to 1 | A | 1 s | 1 |
| 1 to 2 | A, B | 1 s | 2 |
| 2 to 3 | A, B, C | 1 s | 3 |
| 3 to 4 | A, C | 1 s | 2 |
| 4 to 6 | C | 2 s | 2 |

The area is ten job-seconds. The lifetimes are four, two and four seconds, also totaling ten. Average occupancy is 10/6. Throughput is 3/6 jobs per second and mean latency is 10/3 seconds. Their product is 10/6, so the counts agree despite the different completion order.

## The queue-only counter

A monitoring tool reports four waiting jobs on average and two jobs actively printing on average. Throughput is twenty jobs per second in a stable interval.

1. The average number inside the whole service is six.
2. The mean waiting time before printing is six divided by twenty seconds.
3. Therefore waiting alone accounts for 0.3 seconds per job.

### Feedback

1. Both the waiting and service regions belong to the complete system. Their average occupancies add.
2. **First error.** Six counts both regions. Use the waiting occupancy of four to estimate the mean queue wait, assuming every job passes through both stages.
3. The 0.3 seconds covers the whole stay. Waiting is 0.2 seconds and the average time actively printing is 0.1 seconds.

## Account for a feedback-driven workload

A benchmark uses twelve simulated clients. Each keeps one job outstanding, waits for its completion and then spends 0.1 seconds preparing the next job. The steady measured throughput is thirty completions per second. Find the mean client cycle time, the mean service-system latency including queueing and the average number of jobs outstanding. What changes if the preparation delay is silently omitted from the report?

### Hint

Every client is either preparing or waiting on the service. Apply the occupancy identity to the full cycle with twelve clients, then separate the preparation stage.

### Solution

The mean cycle lasts 12/30 = 0.4 seconds. Subtract the 0.1-second preparation delay to obtain 0.3 seconds in the service. The mean outstanding population is 30 × 0.3 = 9. The remaining three clients on average are preparing, which also equals 30 × 0.1.

Treating all twelve as continuously outstanding would attribute the full 0.4 seconds to the service and overstate the measured latency. Removing the delay from the actual benchmark would change the offered workload. Its new throughput and latency would need to be measured again.
