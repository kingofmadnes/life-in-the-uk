package com.kingofmadnes.lifeintheuk;

import androidx.annotation.NonNull;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.function.Consumer;

/**
 * Google Play Billing for the one non-consumable unlock — the Android twin
 * of ios/App/App/StoreKitPlugin.swift.
 *
 * It is registered under the same JS name, "StoreKit", with the same four
 * methods and the same result shapes, so src/storekit.js, the paywall and
 * the entitlement logic run unchanged on both platforms:
 *
 *   entitlement()  -> { owned: boolean }
 *   product()      -> { id, title, description, price } or {}
 *   purchase({id}) -> { result: "owned" | "cancelled" | "pending" | "failed" }
 *   restore()      -> { owned: boolean }
 *
 * Every method resolves. A store that cannot be reached reports "not owned"
 * and the app carries on in its free tier.
 *
 * Play refunds any purchase that is not acknowledged within three days, so
 * every PURCHASED purchase seen here — new, restored, or one that finished
 * while the app was closed (a pending cash payment, say) — is acknowledged.
 */
@CapacitorPlugin(name = "StoreKit")
public class StoreKitPlugin extends Plugin {

    static final String PRODUCT_ID = "com.kingofmadnes.lifeintheuk.unlock";

    private BillingClient client;
    /** The one purchase() call waiting on the billing sheet, if any. */
    private PluginCall pendingPurchase;

    private final PurchasesUpdatedListener updates = (result, purchases) -> {
        PluginCall call = pendingPurchase;
        pendingPurchase = null;

        int code = result.getResponseCode();
        if (code == BillingClient.BillingResponseCode.OK && purchases != null) {
            String outcome = "failed";
            for (Purchase p : purchases) {
                if (!p.getProducts().contains(PRODUCT_ID)) continue;
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                    acknowledge(p);
                    outcome = "owned";
                } else if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) {
                    outcome = "pending";
                }
            }
            resolveResult(call, outcome);
        } else if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            resolveResult(call, "cancelled");
        } else if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            resolveResult(call, "owned");
        } else {
            resolveResult(call, "failed");
        }
    };

    @Override
    public void load() {
        client = BillingClient.newBuilder(getContext())
            .setListener(updates)
            .enablePendingPurchases(
                PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()
            )
            .enableAutoServiceReconnection()
            .build();
    }

    @Override
    protected void handleOnDestroy() {
        if (client != null) client.endConnection();
    }

    // ---- Connection -------------------------------------------------------

    /** Run `then` once connected; `then.accept(false)` if Play is unreachable. */
    private void connected(Consumer<Boolean> then) {
        if (client.isReady()) {
            then.accept(true);
            return;
        }
        client.startConnection(new BillingClientStateListener() {
            private boolean done = false;

            @Override
            public void onBillingSetupFinished(@NonNull BillingResult result) {
                if (done) return;
                done = true;
                then.accept(result.getResponseCode() == BillingClient.BillingResponseCode.OK);
            }

            @Override
            public void onBillingServiceDisconnected() {
                if (done) return;
                done = true;
                then.accept(false);
            }
        });
    }

    // ---- Owned? -----------------------------------------------------------

    /** Does this Google account own the unlock? Pending payments do not count. */
    private void owned(Consumer<Boolean> then) {
        connected(ok -> {
            if (!ok) {
                then.accept(false);
                return;
            }
            QueryPurchasesParams params = QueryPurchasesParams.newBuilder()
                .setProductType(BillingClient.ProductType.INAPP)
                .build();
            client.queryPurchasesAsync(params, (result, purchases) -> {
                boolean has = false;
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    for (Purchase p : purchases) {
                        if (p.getProducts().contains(PRODUCT_ID)
                            && p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                            acknowledge(p);
                            has = true;
                        }
                    }
                }
                then.accept(has);
            });
        });
    }

    @PluginMethod
    public void entitlement(PluginCall call) {
        owned(has -> {
            JSObject out = new JSObject();
            out.put("owned", has);
            call.resolve(out);
        });
    }

    /**
     * Play keeps the purchase record server-side, so a fresh query is the
     * whole of "restore" — there is no separate sync like AppStore.sync().
     */
    @PluginMethod
    public void restore(PluginCall call) {
        entitlement(call);
    }

    // ---- Product ----------------------------------------------------------

    private void details(Consumer<ProductDetails> then) {
        connected(ok -> {
            if (!ok) {
                then.accept(null);
                return;
            }
            List<QueryProductDetailsParams.Product> list = Collections.singletonList(
                QueryProductDetailsParams.Product.newBuilder()
                    .setProductId(PRODUCT_ID)
                    .setProductType(BillingClient.ProductType.INAPP)
                    .build()
            );
            QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                .setProductList(list)
                .build();
            client.queryProductDetailsAsync(params, (result, found) -> {
                ProductDetails pd = null;
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK && found != null) {
                    for (ProductDetails d : found.getProductDetailsList()) {
                        if (PRODUCT_ID.equals(d.getProductId())) pd = d;
                    }
                }
                then.accept(pd);
            });
        });
    }

    @PluginMethod
    public void product(PluginCall call) {
        details(pd -> {
            JSObject out = new JSObject();
            if (pd != null && pd.getOneTimePurchaseOfferDetails() != null) {
                out.put("id", pd.getProductId());
                out.put("title", pd.getName());
                out.put("description", pd.getDescription());
                out.put("price", pd.getOneTimePurchaseOfferDetails().getFormattedPrice());
            }
            call.resolve(out);
        });
    }

    // ---- Buying -----------------------------------------------------------

    @PluginMethod
    public void purchase(PluginCall call) {
        if (pendingPurchase != null) {
            resolveResult(call, "failed"); // one billing sheet at a time
            return;
        }
        details(pd -> {
            if (pd == null || getActivity() == null) {
                resolveResult(call, "failed");
                return;
            }
            List<BillingFlowParams.ProductDetailsParams> items = new ArrayList<>();
            items.add(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(pd).build());
            BillingFlowParams flow = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(items)
                .build();

            getActivity().runOnUiThread(() -> {
                pendingPurchase = call;
                BillingResult launched = client.launchBillingFlow(getActivity(), flow);
                int code = launched.getResponseCode();
                if (code == BillingClient.BillingResponseCode.OK) return; // answer arrives in `updates`
                pendingPurchase = null;
                if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) resolveResult(call, "owned");
                else if (code == BillingClient.BillingResponseCode.USER_CANCELED) resolveResult(call, "cancelled");
                else resolveResult(call, "failed");
            });
        });
    }

    private void acknowledge(Purchase p) {
        if (p.isAcknowledged()) return;
        AcknowledgePurchaseParams params = AcknowledgePurchaseParams.newBuilder()
            .setPurchaseToken(p.getPurchaseToken())
            .build();
        client.acknowledgePurchase(params, r -> { /* retried on the next launch's query */ });
    }

    private static void resolveResult(PluginCall call, String result) {
        if (call == null) return;
        JSObject out = new JSObject();
        out.put("result", result);
        call.resolve(out);
    }
}
