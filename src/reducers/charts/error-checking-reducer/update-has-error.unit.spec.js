// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { expect } from "chai"
import updateHasError, { missing, noError, hasError } from "./update-has-error"

const CHART_ID = 1

function createChartsState(chartState) {
  return {
    [CHART_ID]: {
      hasError: false,
      ...chartState
    }
  }
}

describe("updateHasError Reducer Helper", () => {
  describe("when any required selector has no value", () => {
    const state = createChartsState({
      measures: [{ isRequired: true, value: null, name: "size" }],
      dimensions: [{ isRequired: true, value: "arrdelay" }]
    })

    it("should set hasError to a reason string naming the selector", () => {
      const {
        1: { hasError }
      } = updateHasError(CHART_ID)(state)
      expect(hasError).to.eql(
        'measures[0] "size": required value missing or still loading'
      )
    })
  })

  describe("when any required selector is loading", () => {
    const state = createChartsState({
      measures: [{ isRequired: true, value: "carrier_name" }],
      dimensions: [
        { isRequired: true, value: "arrdelay", loading: true, name: "x" }
      ]
    })
    it("should set hasError to a reason string naming the selector", () => {
      const {
        1: { hasError }
      } = updateHasError(CHART_ID)(state)
      expect(hasError).to.eql(
        'dimensions[0] "x": required value missing or still loading'
      )
    })
  })

  describe("when a required selector has an error", () => {
    const state = createChartsState({
      measures: [
        { isRequired: true, value: "airtime", isError: true, name: "size" }
      ],
      dimensions: [{ isRequired: true, value: "arrdelay" }]
    })
    it("should set hasError to a reason string naming the selector", () => {
      const {
        1: { hasError }
      } = updateHasError(CHART_ID)(state)
      expect(hasError).to.eql('measures[0] "size": flagged isError')
    })
  })

  describe("when all required selectors have a value, are not loading, and do not have errors", () => {
    const state = createChartsState({
      measures: [{ isRequired: true, value: "airtime" }],
      dimensions: [{ isRequired: true, value: "arrdelay" }]
    })
    it("should set hasError false", () => {
      const {
        1: { hasError }
      } = updateHasError(CHART_ID)(state)
      expect(hasError).to.eql(false)
    })
  })

  describe("when an optional selector is unbound", () => {
    const state = createChartsState({
      measures: [
        { isRequired: true, value: "airtime" },
        { isRequired: false, name: "color" }
      ],
      dimensions: [{ isRequired: true, value: "arrdelay" }]
    })
    it("should set hasError false", () => {
      const {
        1: { hasError }
      } = updateHasError(CHART_ID)(state)
      expect(hasError).to.eql(false)
    })
  })
})
