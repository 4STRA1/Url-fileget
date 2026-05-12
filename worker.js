export default {

  async fetch(request) {

    // CORS
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "*"
    };

    // preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: corsHeaders
      });
    }

    try {

      const reqUrl =
        new URL(request.url);

      const target =
        reqUrl.searchParams.get("url");

      if (!target) {

        return new Response(
          "Missing url parameter",
          {
            status: 400,
            headers: corsHeaders
          }
        );
      }

      // fetch
      const res =
        await fetch(target, {

          headers: {

            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",

            "Accept":
              "*/*"
          }
        });

      const contentType =
        res.headers.get("content-type") ||
        "text/html";

      const body =
        await res.text();

      return new Response(body, {

        status: 200,

        headers: {
          ...corsHeaders,
          "Content-Type": contentType
        }
      });

    } catch (err) {

      return new Response(

        "Fetch Error: " + err.message,

        {
          status: 500,
          headers: corsHeaders
        }
      );
    }
  }
}