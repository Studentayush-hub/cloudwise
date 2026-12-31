export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(
    {
      success: true,
      status: "healthy",
      application: "CloudWise",
      message: "CloudWise API is running successfully.",
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
    },
  );
}
