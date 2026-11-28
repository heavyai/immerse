// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import checkForMissingMeasures from "./check-for-missing-measures"

describe("checkForMissingMeasures", () => {
  it("marks missing single-source measures by position vs minMeasures", () => {
    // pointmap minMeasures: 2
    const check = checkForMissingMeasures("pointmap")
    expect(
      check([{}, { value: "x" }, {}, { value: "y", loading: true }])
    ).toEqual([
      { isRequired: true },
      { value: "x", isRequired: false },
      { isRequired: false },
      { value: "y", loading: true, isRequired: false }
    ])
  })

  it("counts required positions per data source, not globally", () => {
    // pointmap minMeasures: 2 — slots 0-1 of EACH source are required
    const check = checkForMissingMeasures("pointmap", true)
    const measures = [
      { multiSourceIndex: 0 },
      { multiSourceIndex: 0 },
      { multiSourceIndex: 0 },
      { multiSourceIndex: 1 },
      { multiSourceIndex: 1 },
      { multiSourceIndex: 1 }
    ]
    expect(check(measures).map((m) => m.isRequired)).toEqual([
      true,
      true,
      false,
      true,
      true,
      false
    ])
  })

  it("does not freeze per-source counts (regression: spread-order bug)", () => {
    // The old accumulator spread `...acc.counts` over the incremented key so
    // counts froze at 1 — every measure past the first stayed isRequired for
    // minMeasures >= 2.
    const check = checkForMissingMeasures("pointmap", true)
    const measures = [{ multiSourceIndex: 0 }, {}, {}].map((m) => ({
      multiSourceIndex: 0,
      ...m
    }))
    expect(check(measures).map((m) => m.isRequired)).toEqual([
      true,
      true,
      false
    ])
  })

  it("treats a bound multi-source required slot as satisfied, not required", () => {
    const check = checkForMissingMeasures("pointmap", true)
    const measures = [
      { multiSourceIndex: 0, value: "x" },
      { multiSourceIndex: 0, value: "y" },
      { multiSourceIndex: 0 }
    ]
    expect(check(measures).map((m) => m.isRequired)).toEqual([
      false,
      false,
      false
    ])
  })
})
