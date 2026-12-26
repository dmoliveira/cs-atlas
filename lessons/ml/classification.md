# How many alarms should a maintenance team investigate?

A model gives each printer a score between zero and one. Higher scores suggest a fault. A technician can inspect only four printers before the next lab begins. A default threshold of 0.5 would produce six alerts. How should the team decide which errors it can afford and what to report about the selected threshold?

## Build the decision table from labeled examples

A score becomes a binary decision only after applying a rule. Use “alert when score is at least t”. A true positive is a faulty printer that receives an alert. A false positive is a working printer that receives one. A false negative is a faulty printer that remains unflagged. A true negative is a working printer that correctly receives no alert.

**Precision** divides true positives by all alerts. It estimates how often an investigation finds a fault. **Recall** divides true positives by all actual faults. It measures how many faulty printers were found. The same true positives appear in both numerators. Their denominators depend on which group you begin with.

~~~js
function metrics(rows, threshold) {
  let tp = 0, fp = 0, fn = 0, tn = 0
  for (const { score, fault } of rows) {
    if (score >= threshold) {
      if (fault) tp++
      else fp++
    } else if (fault) fn++
    else tn++
  }
  return { tp, fp, fn, tn,
    precision: tp + fp ? tp / (tp + fp) : null,
    recall: tp + fn ? tp / (tp + fn) : null }
}
~~~

~~~try
// Move the threshold just above a tied pair. Which counts change together? Try a threshold where no faults are predicted.
const rows = [
  {score:0.8, fault:true}, {score:0.6, fault:false},
  {score:0.6, fault:true}, {score:0.3, fault:false}
]
console.log(metrics(rows, 0.6))
console.log(metrics(rows, 0.61))
~~~

If no alerts are issued, precision has a zero denominator. The function reports a missing value explicitly. If the evaluation set has no actual faults, recall is likewise undefined. Explain these cases in a report so readers can distinguish absent evidence from a measured zero.

## Change the threshold without retraining

Sort the validation cases by decreasing score. Lowering the threshold admits more cases to the positive group. A newly admitted fault increases true positives and reduces false negatives. A newly admitted working printer increases false positives. Recall therefore cannot fall as the threshold falls on a fixed labeled set, but precision can move in either direction.

Scores that tie at the threshold all receive the same decision under the chosen rule. A strict inspection limit may require a separate allocation policy for ties. A high score also need not be a calibrated probability. A threshold of 0.8 by itself makes no promise that eighty percent of flagged devices are faulty.

Before choosing t, specify the tradeoff. False alerts use technician time. Missed faults may disrupt a class. Use validation data to compare the available operating points and hold the final test data aside. Record the numerical threshold, whether equality is included and how tied cases are handled.

## Sweep a small score list

The eight validation scores in descending order are 0.95, 0.90, 0.80, 0.70, 0.65, 0.50, 0.40 and 0.20. Their labels in the same order are fault, working, fault, fault, working, fault, working and working. There are four real faults.

| Threshold | Alerts | True positives | Precision | Recall |
| --- | --- | --- | --- | --- |
| 0.95 | 1 | 1 | 1 | 1/4 |
| 0.90 | 2 | 1 | 1/2 | 1/4 |
| 0.80 | 3 | 2 | 2/3 | 2/4 |
| 0.70 | 4 | 3 | 3/4 | 3/4 |
| 0.50 | 6 | 4 | 4/6 | 1 |
| 0.20 | 8 | 4 | 4/8 | 1 |

At the four-inspection limit, threshold 0.70 finds three faults and spends one inspection on a working unit. The result at 0.90 followed by 0.80 shows precision increasing as the threshold falls. No score-only threshold on this list captures the fourth fault within four inspections.

## A reassuring overall accuracy

In a second fleet, only five of a hundred printers are faulty. A model labels all one hundred as working.

1. All 95 working printers receive the correct label.
2. Overall accuracy is 95/100 = 95%.
3. The model therefore catches 95% of real faults.

### Feedback

1. Those are true negatives when the positive class is a fault.
2. Accuracy counts correct decisions across the whole fleet. Here all correct decisions came from the working group.
3. **First error.** Recall divides true positives by all actual positives. None of the five faulty printers was flagged, so recall is 0/5. A maintenance team would miss every repair despite high overall accuracy.

## Put a cost on each kind of mistake

Use the eight-score list again, this time without the four-inspection limit. Each false alert costs two units. Each missed fault costs five. Correct decisions have zero cost. Choose the minimum-cost threshold from all distinct operating points, including the possibility of no alerts. What changes if the hard four-inspection limit returns?

### Hint

Begin with four missed faults. As you add scores in descending order, subtract five for each newly found fault and add two for each working printer.

### Solution

With zero alerts the cost is 20. The costs after one through eight alerts are 15, 17, 12, 7, 9, 4, 6 and 8. The minimum is four at six alerts, obtained with threshold 0.50. Two false alerts remain and all four faults are found.

With at most four alerts, only the first five operating points including zero are feasible. The best of those costs seven at threshold 0.70, from one false alert and one missed fault. This is the best measured choice for these validation cases and costs. Estimate its performance on separate test data.
