// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { values } from "ramda"
import { setChart } from "reducers/charts/charts-reducer-helpers"

export const missing = (selector) =>
  selector.isRequired ? !selector.value || selector.loading : false

export const noError = (selector) => !selector.isError && !missing(selector)

// A string hasError doubles as the chart's error reason —
// mapStateToProps surfaces it via the `errorType` prop while truthiness
// still gates rendering (the "sort" reason is already produced by
// SET_CHART_HAS_ERROR). Naming the failed selector makes an otherwise
// silent dead-chart state self-describing.
const selectorFailureReason = (selector, kind, index) =>
  selector.isError
    ? `${kind}[${index}] "${selector.name || "?"}": flagged isError`
    : `${kind}[${index}] "${
        selector.name || "?"
      }": required value missing or still loading`

export function hasError(chartId, state) {
  const chart = state[chartId]
  for (const kind of ["measures", "dimensions"]) {
    const selectors = values(chart[kind] || {})
    for (let index = 0; index < selectors.length; index++) {
      if (!noError(selectors[index])) {
        return selectorFailureReason(selectors[index], kind, index)
      }
    }
  }
  return false
}

export default (chartId) => (state) =>
  setChart(chartId, "hasError", hasError(chartId, state))(state)
