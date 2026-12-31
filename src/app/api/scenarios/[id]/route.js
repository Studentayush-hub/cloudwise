import { NextResponse } from "next/server";
import { query } from "../../../../lib/database.js";

// ========================================
// GET: Retrieve scenario by ID
// ========================================

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    if (!/^[1-9]\d*$/.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid scenario ID.",
        },
        { status: 400 },
      );
    }

    const result = await query(
      `
            SELECT *
            FROM scenarios
            WHERE id = $1
            `,
      [id],
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Scenario not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Scenario retrieved successfully.",
      scenario: result.rows[0],
    });
  } catch (error) {
    console.error("GET Scenario Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve scenario.",
      },
      { status: 500 },
    );
  }
}

// ========================================
// PUT: Update scenario by ID
// ========================================

export async function PUT(request, { params }) {
  try {
    const { id } = await params;

    if (!/^[1-9]\d*$/.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid scenario ID.",
        },
        { status: 400 },
      );
    }

    const body = await request.json();

    const { name, workload, recommendation, costBreakdown } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      !workload ||
      typeof workload !== "object" ||
      Array.isArray(workload) ||
      !recommendation ||
      typeof recommendation !== "object" ||
      Array.isArray(recommendation) ||
      !costBreakdown ||
      typeof costBreakdown !== "object" ||
      Array.isArray(costBreakdown)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid scenario data is required.",
        },
        { status: 400 },
      );
    }

    const result = await query(
      `
            UPDATE scenarios
            SET
                name = $1,
                workload = $2::jsonb,
                recommendation = $3::jsonb,
                cost_breakdown = $4::jsonb
            WHERE id = $5
            RETURNING *
            `,
      [
        name.trim(),
        JSON.stringify(workload),
        JSON.stringify(recommendation),
        JSON.stringify(costBreakdown),
        id,
      ],
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Scenario not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Scenario updated successfully.",
      scenario: result.rows[0],
    });
  } catch (error) {
    console.error("PUT Scenario Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update scenario.",
      },
      { status: 500 },
    );
  }
}

// ========================================
// DELETE: Delete scenario by ID
// ========================================

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    if (!/^[1-9]\d*$/.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid scenario ID.",
        },
        { status: 400 },
      );
    }

    const result = await query(
      `
            DELETE FROM scenarios
            WHERE id = $1
            RETURNING id, name
            `,
      [id],
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Scenario not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Scenario deleted successfully.",
      deletedScenario: result.rows[0],
    });
  } catch (error) {
    console.error("DELETE Scenario Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete scenario.",
      },
      { status: 500 },
    );
  }
}
