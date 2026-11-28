// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import updateHasError, { hasError } from "./update-has-error"

const CHART_ID = 1

function createChartsState(chartState) {
  return {
    [CHART_ID]: {
      hasError: false,
      ...chartState
    }
  }
}

describe("updateHasError", () => {
  it("reports the unbound required selector as the reason", () => {
    const state = createChartsState({
      measures: [{ isRequired: true, value: null, name: "size" }],
      dimensions: [{ isRequired: true, value: "arrdelay" }]
    })
    expect(hasError(CHART_ID, state)).toEqual(
      'measures[0] "size": required value missing or still loading'
    )
    expect(updateHasError(CHART_ID)(state)[CHART_ID].hasError).toEqual(
      'measures[0] "size": required value missing or still loading'
    )
  })

  it("reports the isError-flagged selector as the reason", () => {
    const state = createChartsState({
      measures: [{ isRequired: true, value: "airtime", isError: true }],
      dimensions: [{ isRequired: true, value: "arrdelay" }]
    })
    expect(hasError(CHART_ID, state)).toEqual(
      'measures[0] "?": flagged isError'
    )
  })

  it("reports a loading required selector", () => {
    const state = createChartsState({
      measures: [{ isRequired: true, value: "a" }],
      dimensions: [
        { isRequired: true, value: "arrdelay", loading: true, name: "x" }
      ]
    })
    expect(hasError(CHART_ID, state)).toEqual(
      'dimensions[0] "x": required value missing or still loading'
    )
  })

  it("returns false when every required selector is satisfied", () => {
    const state = createChartsState({
      measures: [{ isRequired: true, value: "airtime" }],
      dimensions: [{ isRequired: true, value: "arrdelay" }]
    })
    expect(hasError(CHART_ID, state)).toBe(false)
  })

  it("tolerates an unbound OPTIONAL selector (rastermap-style color slot)", () => {
    const state = createChartsState({
      measures: [
        { isRequired: true, value: "airtime" },
        { isRequired: false, name: "color" }
      ],
      dimensions: []
    })
    expect(hasError(CHART_ID, state)).toBe(false)
  })

  it("does not flag an optional selector that is bound but still loading", () => {
    const state = createChartsState({
      measures: [
        { isRequired: true, value: "airtime" },
        { isRequired: false, value: "color", loading: true }
      ],
      dimensions: []
    })
    expect(hasError(CHART_ID, state)).toBe(false)
  })

  it("never collides with the reserved 'sort' reason", () => {
    const state = createChartsState({
      measures: [{ isRequired: true, isError: true }],
      dimensions: []
    })
    expect(hasError(CHART_ID, state)).not.toBe("sort")
  })
})
