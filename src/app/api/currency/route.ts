// Next.js API route for handling currency operations
import { NextRequest, NextResponse } from "next/server";

import { db, doc, getDoc } from "firebase/firestore";

import { CurrencyService } from "@/lib/currency/currency.service";
import { auth } from "@/lib/firebase";

export async function GET(req: NextRequest) {
  try {
    // Get query parameters
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");
    const fromCurrency = searchParams.get("from");
    const toCurrency = searchParams.get("to");
    const amount = searchParams.get("amount");

    switch (action) {
      case "rate":
        if (!fromCurrency || !toCurrency) {
          return NextResponse.json(
            { error: "From and to currencies are required" },
            { status: 400 }
          );
        }

        const rate = await CurrencyService.getExchangeRate(
          fromCurrency,
          toCurrency
        );
        if (rate === null) {
          return NextResponse.json(
            { error: "Exchange rate not found" },
            { status: 404 }
          );
        }

        return NextResponse.json({ rate });

      case "convert":
        if (!fromCurrency || !toCurrency || !amount) {
          return NextResponse.json(
            { error: "From currency, to currency, and amount are required" },
            { status: 400 }
          );
        }

        const amountNum = parseFloat(amount);
        if (isNaN(amountNum)) {
          return NextResponse.json(
            { error: "Invalid amount" },
            { status: 400 }
          );
        }

        const convertedAmount = await CurrencyService.convertAmount(
          amountNum,
          fromCurrency,
          toCurrency
        );
        if (convertedAmount === null) {
          return NextResponse.json(
            { error: "Conversion failed" },
            { status: 500 }
          );
        }

        return NextResponse.json({ convertedAmount });

      case "currencies":
        const currencies = await CurrencyService.getCurrencyList();
        return NextResponse.json({ currencies });

      case "rates":
        if (!fromCurrency) {
          return NextResponse.json(
            { error: "From currency is required" },
            { status: 400 }
          );
        }

        const rates =
          await CurrencyService.getExchangeRatesForCurrency(fromCurrency);
        return NextResponse.json({ rates });

      case "lastUpdate":
        const lastUpdate = await CurrencyService.getLatestRatesUpdate();
        return NextResponse.json({ lastUpdate });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Currency operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform currency operation" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    // Get user from Firebase Auth
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decodedToken = await auth.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Check if user is admin
    const userDoc = await getDoc(doc(db, "users", userId));
    if (!userDoc.exists()) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userData = userDoc.data();
    if (!userData.roles?.includes("admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Parse request body
    const body = await req.json();
    const { action, fromCurrency, toCurrency, rate, rates } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "updateRate":
        if (!fromCurrency || !toCurrency || rate === undefined) {
          return NextResponse.json(
            { error: "From currency, to currency, and rate are required" },
            { status: 400 }
          );
        }

        await CurrencyService.updateExchangeRate(
          fromCurrency,
          toCurrency,
          rate,
          "admin"
        );
        return NextResponse.json({ success: true });

      case "updateRates":
        if (!rates || !Array.isArray(rates)) {
          return NextResponse.json(
            { error: "Rates array is required" },
            { status: 400 }
          );
        }

        await CurrencyService.updateMultipleRates(
          rates.map((r) => ({
            from: r.from,
            to: r.to,
            rate: r.rate,
            source: "admin",
          }))
        );
        return NextResponse.json({ success: true });

      case "initializeDefaults":
        await CurrencyService.initializeDefaultRates();
        return NextResponse.json({ success: true });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Currency update error:", error);
    return NextResponse.json(
      { error: "Failed to update currency rates" },
      { status: 500 }
    );
  }
}
