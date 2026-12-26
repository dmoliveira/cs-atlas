# What did a model learn when it recognizes every sensor in the test set?

A student collects one hundred temperature readings from each of twenty devices. A random split of the two thousand rows gives an impressive error score. The model then performs poorly on five newly manufactured devices. Before adding features or changing the optimizer, ask what kind of unfamiliar case the original test actually represented.

## Define the deployment question before splitting

A new observation from a known device and a first observation from a new device require different generalization. Measurements from one instrument can share calibration offsets, installation conditions and nearby timestamps. When rows from every instrument appear in both training and test data, the model may exploit a familiar device signature. That can be useful for the known-device question and misleading for the new-device question.

Choose the independent **unit of separation** to match the intended use. For new devices, assign each device entirely to one partition. For future measurements, place the test period after the training period and check that every feature would have been available at prediction time. For a new site, even different instruments at the same site may be too closely related to represent a new environment.

Keep an explicit list of the assigned groups and a reproducible split procedure. Count devices, examples and important target categories in every partition. A large test row count can conceal a small number of genuinely independent devices. Reporting results per device can reveal one poorly served group hidden by an overall mean.

## Keep model selection away from the final test

Use training data to fit the parameters of a candidate. Use validation data to choose features, model size, thresholds or stopping time. After those decisions are fixed, evaluate the selected procedure on an untouched test set. If the reported test score guides another round of changes, that set has become part of model selection.

A preprocessing step can leak information even when model fitting never reads test labels. Suppose missing values are filled using the overall feature mean. Computing that mean from all devices before splitting lets future devices affect the training representation. Fit the imputation rule on training data and apply the resulting rule unchanged to validation and test examples.

~~~js
function checkGroups(train, validation, test) {
  const groups = [train, validation, test].map(rows =>
    new Set(rows.map(row => row.device)))
  return groups.every((group, i) =>
    [...group].every(id => groups.every((other, j) =>
      i === j || !other.has(id))))
}
~~~

~~~try
// Give two measurements from the same device different values. Does changing the measurement prevent leakage? Move them into one split.
const a = { device: 'K', value: 12 }
const b = { device: 'K', value: 19 }
const c = { device: 'M', value: 11 }
const d = { device: 'N', value: 10 }
console.log(checkGroups([a], [b], [c,d]))
console.log(checkGroups([a,b], [c], [d]))
~~~

This check detects shared device identifiers. It cannot detect two identifiers for the same device, hidden duplicates or information computed from future labels. Data provenance and the definition of the deployment case remain essential.

## Compare models on three held-out devices

Two candidates are scored by mean absolute error. Each row gives an entire validation device and its number of readings. Device A supplied many more readings. Choose the appropriate averaging rule for a randomly selected reading and for a randomly selected device.

| Device | Readings | Model P error | Model Q error |
| --- | --- | --- | --- |
| A | 100 | 1 | 2 |
| B | 10 | 6 | 3 |
| C | 10 | 6 | 3 |
| Equal device weight | 3 devices | 13/3 ≈ 4.33 | 8/3 ≈ 2.67 |
| Equal reading weight | 120 readings | 220/120 ≈ 1.83 | 260/120 ≈ 2.17 |

P wins on the average reading while Q wins on the average device. The arithmetic mirrors the conditional probability lesson. Select the target measure based on how the deployed system will be used. If both views matter, publish both alongside the per-device counts. Keep the final test independent of this choice.

## A test set used as a scoreboard

A team trains fifty candidates on a training split and scores every one on the same test set. It publishes only the lowest error.

1. The test set remained independent of model choice because the optimizer never received its gradients.
2. The minimum observed test error therefore gives an unbiased assessment of the selected procedure.
3. Trying fifty more choices on the same test can only improve confidence in the estimate.

### Feedback

1. **First error.** Selecting the winner using test scores lets those observations influence the final model even without gradients. This set has served as validation data.
2. Selecting the minimum tends to favor candidates that benefited from chance on this set. Evaluate the frozen choice on fresh data.
3. Repeated comparisons add opportunities to select noise. Keep the selection work separate and plan the final evaluation before seeing its results.

## Plan for new devices and future weeks

You have data for thirty devices over eight weeks. Deployment will predict week eight on unseen devices using information from before week eight. Design a training, validation and test assignment that exercises both kinds of novelty. State where normalization is fitted, how to compare a simple baseline and what uncertainty remains after the evaluation.

### Hint

Hold out whole devices and move the validation period forward in time. Write which readings may be used to select a method and which must remain sealed until the method is fixed.

### Solution

One design trains on devices 1 through 20 during weeks 1 through 6. Validate on devices 21 through 25 during week 7. Reserve devices 26 through 30 for the final week 8 evaluation. Exclude their earlier data from fitting and use only features available at the intended prediction time. Fit scaling and a training-mean baseline on the training partition.

Choose the model and metric on validation, freeze the procedure and score it and the baseline on the same test examples. Report each device’s result as well as the chosen aggregate. Five test devices in a single week leave substantial uncertainty about new hardware types and later seasonal changes. A future study can repeat the design across more cohorts.
