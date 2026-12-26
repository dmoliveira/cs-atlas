// Each stage pairs a prediction with a reproducible lab setup and a transfer task.
export const investigations = {
  weather: {
    goal: 'Hand a teammate a sensor-to-fan diagram. Label the units at each boundary, draw the controller’s two states and include a trace that crosses both thresholds.',
    stages: [
      {
        context:
          'A sensor simulator sends a starting reading followed by changes. Store tenths of a degree as whole counts. A start of 8 means 0.8 °C. Each update adds 3 counts. Write the initial state separately so the first reading does not accidentally count as an update.',
        setup: [4, 3, 8],
        experiment:
          'Follow the total at passes 0 through 4. Convert the last value to degrees only after the loop ends.',
        question: 'What is the final temperature in degrees Celsius after four updates?',
        answer: 2,
        why: 'The counts are 8, 11, 14, 17 and 20. Divide the final 20 by 10 to read 2.0 °C. There are five readings including the initial state.',
        extend:
          'Add a missing packet between updates two and three. Show how your display distinguishes “no new measurement” from a real measurement of zero.',
      },
      {
        context:
          'The real instrument sends two unsigned bytes per measurement. Its first byte carries units, and the second carries groups of 256. A warm sample arrives as decimal bytes 14 and 1. The packet still measures tenths of a degree.',
        setup: [14, 1, 0],
        experiment:
          'Decode the same two bytes in both orders. Save the count under each interpretation and note which one is plausible for room air.',
        question:
          'What temperature in degrees Celsius does the specified little-endian packet represent?',
        answer: 27,
        why: 'The count is 14 + 256 × 1 = 270. Each count is a tenth of a degree, so the reading is 27 °C. Reversing the weights gives 3,585 counts.',
        extend:
          'Encode 30.0 °C yourself. Pass your pair of bytes to a partner without the original temperature and ask them to recover it.',
      },
      {
        context:
          'A recurring electrical disturbance makes the temperature trace ripple. The logger samples ten times a second. A slow-looking ripple could also be a much faster signal seen too rarely. Compare cosine waves that both start at a peak.',
        setup: [8, 10],
        experiment:
          'Compare frequencies of 8 and 2 Hz at 10 samples per second. Keep the starting phase fixed. Then raise the sampling rate to 20 Hz.',
        question:
          'At 10 samples per second, what positive frequency below 5 Hz gives the same samples as 8 Hz?',
        answer: 2,
        why: 'Between samples the fast wave advances 0.8 cycles. This is equivalent to moving back 0.2 cycles. Cosine is even, so the samples match a forward motion of 0.2 × 10 = 2 cycles per second.',
        extend:
          'Design a second recording that separates the two candidates. Mark the first sample time at which their predicted values differ.',
      },
      {
        context:
          'The controller receives calibrated readings in degrees. Start with the fan off. Turn it on at 24 °C or above and off at 21 °C or below. Between those limits keep the old state. This memory is called hysteresis.',
        setup: [12, 24, 3],
        experiment:
          'Step through all twelve readings. Draw a mark only when the fan changes state. Repeat with the gap set to zero.',
        question: 'How many times does the fan change state across the twelve readings with a 3 °C gap?',
        answer: 4,
        why: 'Reading 3 switches the fan on. Reading 9 turns it off. Readings 11 and 12 switch it on and then off. Values of 23 after the first switch leave the fan running.',
        extend:
          'Assume the thermometer reads one degree high. Correct the data before comparing it with the limits. Which transitions move or disappear?',
      },
    ],
  },
  computer: {
    goal: 'Deliver a small paper computer that evaluates 2 + 3 × 4. Include the bit pattern, an instruction trace, a stack diagram and a measured or predicted limit on speedup.',
    stages: [
      {
        context:
          'The first prototype has a four-bit unsigned result register. Its bit weights are 8, 4, 2 and 1. The arithmetic unit must add 0010 and 1100 after multiplying 3 by 4. Record a carry separately when the true sum exceeds the register.',
        setup: [14],
        experiment:
          'Identify the four rightmost bits. Move from 14 through 16 and look at the weight that first lights up outside the register.',
        question:
          'Starting from 14, how many increments of one fit before the first overflow? Count only the increments that still fit.',
        answer: 1,
        why: '1110 becomes 1111, which is 15. The next increment needs 10000. A four-bit register on its own would hold 0000 and lose the high bit.',
        extend:
          'Draw the output and carry for adding 3 to 14. Explain why checking only the stored result misses the overflow.',
      },
      {
        context:
          'A short program loads two inputs, multiplies them and adds a constant. Model four instructions moving through five one-cycle stages. Start the first instruction in cycle 1. Normally the next one starts a cycle later. One dependency inserts a single bubble in the stream.',
        setup: [9, 1],
        experiment:
          'Compare cycles 8 and 9. Turn off the dependency and repeat. Count a result only after its final stage ends.',
        question: 'How many cycles are needed to finish all four instructions with the one-cycle stall?',
        answer: 9,
        why: 'The first instruction needs five cycles. Three more instructions then finish one per cycle in the ideal pipeline. One stall changes 5 + 3 into 9 cycles.',
        extend:
          'Sketch a fifth independent instruction after the fourth. Predict the new end time and identify the stage that would be idle during the bubble.',
      },
      {
        context:
          'Compile 2 + 3 × 4 into stack instructions. PUSH puts a number on top. MUL and ADD each remove the top two values and put back one result. Multiplication binds more tightly, so the program is PUSH 2, PUSH 3, PUSH 4, MUL, ADD.',
        setup: [2, 4, 0],
        experiment:
          'Compare the two expression trees with multiplier 4. Follow the operation that must finish before its parent can run.',
        question:
          'What is the largest number of values held on the stack at once by the five instructions above?',
        answer: 3,
        why: 'After each instruction the stack has 1, 2, 3, 2 and 1 values. MUL replaces 3 and 4 with 12. ADD leaves the single result 14.',
        extend:
          'Parenthesize the addition first and compile that expression. Compare its peak stack depth and check whether the result still fits in four bits.',
      },
      {
        context:
          'The computer now evaluates batches of expressions. A batch takes 100 ms on one worker. Reading and writing use 20 ms that cannot be split. The remaining 80 ms divides evenly among four workers. Start with no overhead.',
        setup: [4, 80, 0],
        experiment:
          'Compare 1, 4 and 16 workers. Calculate total time from speedup, then add a cost of 1% per extra worker.',
        question: 'How many milliseconds does the batch take on four workers with no extra cost?',
        answer: 40,
        why: 'The 20 ms serial part remains. The parallel work takes 80 ÷ 4 = 20 ms, for 40 ms overall. Speedup is 100 ÷ 40 = 2.5.',
        extend:
          'Find two worker counts where adding workers makes the batch slower at 1% cost. Explain why the parallel fraction alone cannot justify the larger machine.',
      },
    ],
  },
  viewer: {
    goal: 'Build or sketch a small gallery with one interactive 3D model. Explain a resize, a boundary click and the projected location of a vertex in one coordinate system.',
    stages: [
      {
        context:
          'The gallery lays out six previews. Each card needs at least 160 pixels. Leave 16 pixels between neighbors and no outer padding. Resize events can change the number of columns, so choose it from the current width.',
        setup: [512, 160, 16],
        experiment:
          'Compare widths of 511 and 512 pixels. At each width write the column count, row count and actual width of a card.',
        question:
          'What is the smallest gallery width in pixels that fits exactly three minimum-width cards in one row?',
        answer: 512,
        why: 'Three cards use 480 pixels. Two interior gaps add 32. At 511 pixels the third card would have to shrink below the minimum, so it wraps.',
        extend:
          'Reserve a 24-pixel toolbar on the left. Compute the new outer width for three cards and mark where the third card starts.',
      },
      {
        context:
          'A drag selects a half-open interval of horizontal coordinates. Include the start and exclude the end. One panel spans [4, 8) in grid units. The drag starts at 6 and covers five units. This convention also works for appointment times.',
        setup: [6, 5],
        experiment:
          'Use the calendar conflict meter as a one-dimensional hit test. Move the start to 8 while keeping the duration fixed.',
        question: 'How many grid units does the original selection [6, 11) share with the panel [4, 8)?',
        answer: 2,
        why: 'Take the later start, 6, and the earlier end, 8. The overlap is 8 − 6 = 2. A new selection starting exactly at 8 shares no units.',
        extend:
          'Write a two-axis hit test for adjacent tiles. Check all four corners and show why a point on a shared edge belongs to at most one tile.',
      },
      {
        context:
          'The model contains the triangle (0, 0), (2, 0), (0, 2). In Cartesian coordinates, stretch its horizontal axis by 2 and then rotate it counterclockwise by 90 degrees around the origin. Keep shear at zero.',
        setup: [90, 2, 0],
        experiment:
          'Compare the original and transformed basis directions. Track the point that starts on the positive horizontal axis.',
        question: 'What is the final y coordinate of the vertex that started at (2, 0)?',
        answer: 4,
        why: 'The stretch sends (2, 0) to (4, 0). A quarter turn sends (x, y) to (−y, x), giving (0, 4). Reversing the operations would leave this vertex at (0, 2).',
        extend:
          'Trace the third vertex and compute the new area. Explain why changing the rotation angle alone preserves that area.',
      },
      {
        context:
          'Project a point into the panel with a pinhole camera. Its horizontal offset in pixels is focal length × horizontal coordinate ÷ positive camera distance. Use a focal length of 310 pixels. A vertex lies 1 unit to the right and 5 units in front of the camera.',
        setup: [0, 0, 6, 0],
        experiment:
          'Observe the near face of the unrotated cube at camera distance 6. Its depth offset is −1, so the face is 5 units away. Compare with orthographic projection.',
        question:
          'How many pixels to the right of the image center does this near vertex appear in perspective?',
        answer: 62,
        why: 'The horizontal offset is 310 × 1 ÷ 5 = 62 pixels. At twice the distance, the same horizontal coordinate produces half the offset.',
        extend:
          'Mark a point that is twice as far away and twice as far to the right. Explain why a 2D click cannot tell the two points apart without depth information.',
      },
    ],
  },
  bikes: {
    goal: 'Propose a bike refill schedule. Include an event log, a table with empty stations, a baseline demand estimate and a comparison of two policies on identical arrivals.',
    stages: [
      {
        context:
          'A docking station receives six requests, labeled 1 through 6 in arrival order. Two bikes become available. The station looks up each rider by request ID in a map, while a queue determines which ID is served. These structures solve different problems.',
        setup: [2, 0, 6],
        experiment:
          'Remove two entries using the queue. Switch to the stack without changing the number of requests. Compare who would receive the next bike.',
        question:
          'Under the rule “earliest request first”, what is the ID of the next rider after the first two rentals?',
        answer: 3,
        why: 'A queue removes 1 and then 2. Request 3 is now oldest. A stack would remove 6 and 5 first, leaving 4 on top.',
        extend:
          'Cancel request 4 after the first two rentals. Sketch an operation that skips canceled IDs when they reach the front without scanning the queue for every cancellation.',
      },
      {
        context:
          'The station table contains North, South and East. A separate rentals table contains two rides at South and one at North. Counting demand requires a row for East even when it has no rental. Join stations to rentals with a left join, then group by station.',
        setup: [3, 1],
        experiment:
          'Treat each reader in the joins lab as a station and each loan as a rental. Switch between inner and left joins. Find the unmatched row.',
        question: 'Before grouping, how many rows does this left join produce?',
        answer: 4,
        why: 'North contributes one match, South contributes two and East contributes a row with an empty rental field. Count nonempty rental IDs after grouping to get 1, 2 and 0.',
        extend:
          'Give North two more rentals and introduce a fourth station with none. Compare the mean rentals per station with and without the quiet stations.',
      },
      {
        context:
          'On six successive days, observed demand is 2, 4, 4, 7, 7 and 10 rides. As a first forecast, use the day number plus one. Measure errors by squaring each difference and averaging over all six days.',
        setup: [10, 1],
        experiment:
          'Start with slope 1 and intercept 1. The slope control is scaled by ten. Compare the mean squared error against a slope of 1.5 and intercept 0.',
        question: 'What is the mean squared error for the first forecast, day number plus one?',
        answer: 2.5,
        why: 'Predictions are 2, 3, 4, 5, 6 and 7. The squared errors are 0, 1, 0, 4, 1 and 9. Their sum is 15, and 15 ÷ 6 = 2.5.',
        extend:
          'Keep day seven out of training. Write down both forecasts before revealing an actual count of 6. Which model wins on that day, and why is one day weak evidence?',
      },
      {
        context:
          'Use the shuttle lab as a queue model for a bike station. Each passenger represents a rider and each seat represents a newly available bike. Unused capacity expires at each visit in this simplified model. Six bikes arrive every three minutes, after new riders have joined the line.',
        setup: [12, 6, 3],
        experiment:
          'Track the remaining riders each minute for all twelve minutes. Repeat with a two-minute interval, keeping the arrival sequence and bikes per visit unchanged.',
        question:
          'With six bikes every three minutes, what is the largest number of riders still waiting at the end of any minute?',
        answer: 10,
        why: 'The end-of-minute counts are 1, 3, 0, 4, 9, 7, 9, 10, 5, 5, 6 and 1. The peak occurs at minute eight. Recording the queue before each refill would answer a different question.',
        extend:
          'Compare both policies on peak waiting and the number of visits. Explain how carrying unused bikes into the next minute would change this model.',
      },
    ],
  },
  delivery: {
    goal: 'Give a dispatcher a route recommendation with a road graph, a cost table, a delay estimate and a search trace. Identify one assumption that could reverse your recommendation.',
    stages: [
      {
        context:
          'Represent intersections as vertices and two-way roads as edges. The van starts at A. The unweighted road list is AB, AC, BD, CD, CE, DF, EF and FG. A hop crosses one edge. Label A with distance zero, then label all newly reachable neighbors one layer at a time.',
        setup: [4, 0],
        experiment:
          'Step from zero to four hops. Then add the direct A to E link and check which labels change. Treat each link as usable both ways.',
        question: 'Without the shortcut, what is the minimum number of hops from A to G?',
        answer: 4,
        why: 'G can only be reached through F. The earliest layer containing F is three, for example via A, C, E, F. The final edge adds one hop.',
        extend:
          'Make the road from E to F one-way in the reverse direction on paper. Find a shortest path that still works and a path that no longer does.',
      },
      {
        context:
          'Now compare travel time rather than hop count on a smaller map ending at F. The direct road costs 12 minutes. One alternative uses segments of 2, 3 and 2 minutes. A second uses 5, 1 and 4. Costs are nonnegative and each can be traveled in either direction.',
        setup: [6, 12],
        experiment:
          'Run the weighted route search to completion. Lower the cost of the direct road until it becomes strictly faster than both three-road alternatives.',
        question:
          'With the original costs, how many minutes does the fastest route save over the direct road?',
        answer: 5,
        why: 'A–B–D–F takes 2 + 3 + 2 = 7 minutes. A–C–E–F takes 10. The direct link takes 12, so the saving is 12 − 7 = 5 minutes.',
        extend:
          'Choose a direct cost that creates a tie. Write a second rule, such as minimizing turns, that would let the dispatcher choose consistently.',
      },
      {
        context:
          'The seven-minute route crosses a rail line. To model an occasional delay, roll two independent fair six-sided dice. Exactly when their sum is 7, add twelve minutes. All other outcomes add zero. The direct route still takes twelve minutes.',
        setup: [7, 6],
        experiment:
          'Locate the outcomes that sum to 7. Compare with 6 and 8. Count ordered pairs rather than treating all sums as equally likely.',
        question:
          'Including the delay, what is the expected duration of the seven-minute route in minutes?',
        answer: 9,
        why: 'Six of the 36 ordered pairs trigger a delay. Expected delay is 12 × 6 ÷ 36 = 2 minutes. The mean is 9 even though each actual journey takes either 7 or 19.',
        extend:
          'For a deadline of 13 minutes, compare the probability of arriving late on each route. Explain how a hard deadline changes the decision.',
      },
      {
        context:
          'A street grid has nine columns. Start in the top-left corner and finish in the top-right. A vertical wall blocks the middle column except at row 2, counting from row 0. Motion is one square per step, horizontally or vertically. Manhattan distance ignores the wall.',
        setup: [54, 1, 2],
        experiment:
          'Compare informed search with uniform-cost search on the same wall. Record the route length and the number of expanded cells separately.',
        question: 'How many moves does a shortest legal route need when the opening is at row 2?',
        answer: 12,
        why: 'Eight horizontal moves are unavoidable. Reaching the opening takes two downward moves and returning to the top takes two upward moves. A route with exactly 8 + 2 + 2 moves exists.',
        extend:
          'Move the opening to row 5. Predict the new route length before running the lab. Explain why the start heuristic remains 8 in both configurations.',
      },
    ],
  },
  print: {
    goal: 'Specify a print service that handles short and long jobs. Submit an ordering trace, a fair schedule, a counterexample for a shared counter and a plan for a limited print window.',
    stages: [
      {
        context:
          'A printer receives jobs lasting 5, 3, 7, 1, 6, 2 and 4 minutes. Insert each job into an already sorted prefix by shifting larger entries one slot right. The first job starts the prefix and costs no shifts. Count only moves of an existing entry.',
        setup: [3, 0],
        experiment:
          'Use the mixed input. Follow the first three insertions and record the sorted prefix after each. Then try the same number of insertions on the ascending input.',
        question:
          'How many total shifts have occurred after inserting the jobs lasting 3, 7 and 1 into the initial prefix [5]?',
        answer: 4,
        why: 'Inserting 3 moves 5 once. Inserting 7 moves nothing. Inserting 1 moves 7, 5 and 3, giving 1 + 0 + 3 = 4 shifts.',
        extend:
          'Add two jobs of equal length with different names. Decide whether your comparison should shift equal entries if arrival order must break ties.',
      },
      {
        context:
          'Two documents now need CPU time to render pages. A needs seven ticks and B needs three. Both are ready at tick zero. A starts. Give each unfinished job up to two ticks in turn, skip completed jobs and assume switching is free.',
        setup: [10, 2, 7],
        experiment:
          'Read the timeline from left to right. Compare a time slice of two with a time slice of seven. Measure when B finishes in each case.',
        question: 'At the end of how many elapsed ticks has B finished with a two-tick time slice?',
        answer: 7,
        why: 'A runs for two ticks, B for two and A for two more. B then needs one final tick. The first seven slots read A A B B A A B.',
        extend:
          'Add a one-tick cost each time control changes jobs. Count only switches before B finishes. Compare response time with total completion time.',
      },
      {
        context:
          'Two workers each finish one page. Both increment the same completed-page counter by reading its value and then writing that value plus one. The counter starts at zero. If both read before either writes, their local copies agree.',
        setup: [4, 1],
        experiment:
          'Step through the four operations in the interleaved order. Compare the stored value with a run where one worker finishes before the other reads.',
        question:
          'How many completed pages are missing from the final counter when both workers read zero before writing?',
        answer: 1,
        why: 'Each worker writes 1. The second write replaces the first with the same value. Two pages finished but only one was counted, leaving one missing.',
        extend:
          'Draw a lock around each complete read-and-write pair. Then add a second lock for the job list. Give both workers the same lock order to avoid a circular wait.',
      },
      {
        context:
          'The printer closes in seven minutes. Each job must finish to earn its points and each can be printed at most once. The four (minutes, points) pairs are (2, 3), (3, 4), (4, 6) and (5, 8). Treat minutes as the weight budget in the knapsack lab.',
        setup: [7, 4],
        experiment:
          'Read the last cell for budget 7. Decrease the number of jobs considered to three, then restore the fourth. Notice which earlier subproblem is reused.',
        question: 'What is the maximum score achievable in the seven-minute window?',
        answer: 11,
        why: 'The two-minute and five-minute jobs exactly fill the window and earn 3 + 8 = 11. The three-minute and four-minute pair earns 10. Even the three shortest jobs need nine minutes.',
        extend:
          'Increase the budget to eight. Compare the best selection with the one at seven and explain which earlier decision must be reconsidered.',
      },
    ],
  },
}
