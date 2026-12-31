import { NextResponse } from "next/server";

import { compareCloudCosts } from "../../../lib/calculator.js";
import { recommendCloudModel } from "../../../lib/advisor.js";
import { compareScalingCosts } from "../../../lib/autoscaling.js";

export async function POST(request) {
  try {
    // 1. Receive data from frontend
    const body = await request.json();

    // 2. Check whether request body is valid
    if (body === null || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data.",
        },
        { status: 400 },
      );
    }

    // 3. Generate cloud model recommendation
    const recommendation = recommendCloudModel(body);

    // 4. Calculate and compare cloud costs
    const costComparison = compareCloudCosts(body);

    // 5. Calculate autoscaling results if workload is provided
    let autoscaling = null;

    if (body.workload !== undefined) {
      if (!Array.isArray(body.workload) || body.workload.length !== 24) {
        return NextResponse.json(
          {
            success: false,
            message: "Workload must contain exactly 24 hourly values.",
          },
          { status: 400 },
        );
      }

      autoscaling = compareScalingCosts(body.workload);
    }

    // 6. Send complete results to frontend
    return NextResponse.json(
      {
        success: true,

        message: "Cloud estimate generated successfully.",

        recommendation,

        costComparison,

        autoscaling,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Estimate API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to generate cloud estimate.",
      },
      { status: 400 },
    );
  }
}
