// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { CHARTS } from "constants/charts"
import { ifElse } from "ramda"
import { setIsRequired } from "reducers/charts/helpers/selector-object-helpers"
import { getSelectorIndexInSource } from "reducers/charts/helpers/multi-source-helpers"

// Multi-source aware `isMissing`. Applies the same rule as the single-source
// path — `isRequired` marks a required-position selector that is currently
// missing a value — but counts positions within each data source via
// getSelectorIndexInSource (the helper check-for-missing-dimensions uses),
// since absolute index spans sources. (The old hand-rolled per-source counter
// here spread `...acc.counts` over the increment and froze at 1, so a chart
// with minMeasures >= 2 flagged every measure past the first as required.)
const isMissingMultiSource = (measures, chartType) =>
  measures.map((measure, index) => {
    const indexInSource = getSelectorIndexInSource(measures, index)
    const isRequired = Boolean(
      indexInSource + 1 <= CHARTS[chartType].minMeasures &&
        (!measure.value || measure.loading)
    )

    return setIsRequired(isRequired)(measure)
  })

export function isMissing(chartType) {
  return (measure, index) => {
    const isRequired = index + 1 <= CHARTS[chartType].minMeasures

    return isRequired && (!measure.value || measure.loading)
  }
}

export function measureRequiredCheck(chartType) {
  return ifElse(isMissing(chartType), setIsRequired(true), setIsRequired(false))
}

export default (chartType, multiSource) => (measures) =>
  multiSource
    ? isMissingMultiSource(measures, chartType)
    : measures.map(measureRequiredCheck(chartType))
