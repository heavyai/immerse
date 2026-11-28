// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import {
  CHART_RUNTIME_FIELDS,
  mapStateToSerializedViewState,
  pickStateForViewState
} from "actions/dashboard-action-creators"

const decodeSerializedState = (state) =>
  JSON.parse(window.decodeURIComponent(window.escape(window.atob(state))))

const baseState = () => ({
  connection: { version: "1.0.0" },
  dashboard: {
    saveState: { lastState: "ignore" },
    tabs: {
      t1: {
        charts: {
          "2": {
            type: "geoheat",
            hasError: true,
            dataError: "render failed",
            measures: [{ name: "size", value: "airtime" }]
          }
        }
      }
    }
  },
  charts: {
    "1": {
      type: "geoheat",
      hasError: true,
      dataError: "render failed",
      dcFlag: 3,
      loading: true,
      error: "boom",
      errorType: "sort",
      measures: [{ name: "size", value: "airtime", isError: true }]
    },
    // non-chart bookkeeping entry keyed by table name — same strip rules
    flights_2008: { color: { type: "custom" }, dcFlag: 7, loading: true }
  },
  filters: []
})

describe("pickStateForViewState runtime-field stripping", () => {
  it("strips runtime error fields from every charts entry", () => {
    const result = pickStateForViewState(baseState())
    for (const field of CHART_RUNTIME_FIELDS) {
      expect(result.charts["1"]).not.toHaveProperty(field)
    }
    expect(result.charts["1"].type).toBe("geoheat")
    expect(result.charts["1"].measures[0].isError).toBe(true)
  })

  it("strips runtime fields from non-chart bookkeeping entries", () => {
    const result = pickStateForViewState(baseState())
    expect(result.charts.flights_2008).toEqual({
      color: { type: "custom" }
    })
  })

  it("strips runtime fields inside dashboard.tabs[id].charts", () => {
    const result = pickStateForViewState(baseState())
    const chart = result.dashboard.tabs.t1.charts["2"]
    expect(chart).toEqual({
      type: "geoheat",
      measures: [{ name: "size", value: "airtime" }]
    })
  })

  it("keeps selector-level isError (spec damage stays visible)", () => {
    const serialized = mapStateToSerializedViewState(baseState())
    const decoded = decodeSerializedState(serialized)
    // mapTabState nests charts under tabs[tabId] when DASHBOARD_TABS is
    // on — read them from wherever the doc landed
    const charts =
      decoded.charts ||
      Object.values(decoded.tabs || {}).reduce(
        (acc, tab) => ({ ...acc, ...(tab.charts || {}) }),
        {}
      )
    expect(charts["1"].measures[0].isError).toBe(true)
    expect(charts["1"].hasError).toBeUndefined()
    expect(charts["2"].hasError).toBeUndefined()
    expect(charts["2"].dataError).toBeUndefined()
  })
})
