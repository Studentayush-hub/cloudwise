import { NextResponse } from "next/server";
import { query } from "../../../lib/database.js";

// ========================================
// GET: Retrieve all saved scenarios
// ========================================

export async function GET() {
  try {
    const result = await query(`
            SELECT
                id,
                name,
                workload,
                recommendation,
                cost_breakdown,
                created_at
            FROM scenarios
            ORDER BY created_at DESC
        `);

    return NextResponse.json({
      success: true,
      message: "Scenarios retrieved successfully.",
      total: result.rows.length,
      scenarios: result.rows,
    });
  } catch (error) {
    console.error("GET Scenarios Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve scenarios.",
      },
      { status: 500 },
    );
  }
}

// ========================================
// POST: Save a new scenario
// ========================================

export async function POST(request) {
  try {
    // 1. Receive frontend data
    const body = await request.json();

    const { name, workload, recommendation, costBreakdown } = body;

    // 2. Validate input
    if (
      typeof name !== "string" ||
      !name.trim() ||
      workload === undefined ||
      workload === null ||
      typeof workload !== "object" ||
      recommendation === undefined ||
      recommendation === null ||
      typeof recommendation !== "object" ||
      costBreakdown === undefined ||
      costBreakdown === null ||
      typeof costBreakdown !== "object" ||
      Array.isArray(workload) ||
      Array.isArray(recommendation) ||
      Array.isArray(costBreakdown)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Valid name, workload, recommendation and cost breakdown are required.",
        },
        { status: 400 },
      );
    }

    // 3. Save scenario in Neon PostgreSQL
    const result = await query(
      `
            INSERT INTO scenarios (
                name,
                workload,
                recommendation,
                cost_breakdown
            )
            VALUES ($1, $2::jsonb, $3::jsonb, $4::jsonb)
            RETURNING *
            `,
      [
        name.trim(),
        JSON.stringify(workload),
        JSON.stringify(recommendation),
        JSON.stringify(costBreakdown),
      ],
    );

    // 4. Return saved scenario
    return NextResponse.json(
      {
        success: true,
        message: "Scenario saved successfully.",
        scenario: result.rows[0],
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST Scenario Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to save scenario.",
      },
      { status: 500 },
    );
  }
}
