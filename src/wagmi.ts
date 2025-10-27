import { cookieStorage, createConfig, createStorage, http } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";
import { baseAccount } from "wagmi/connectors";

export function getConfig() {
  return createConfig({
    chains: [base, baseSepolia],
    connectors: [
      baseAccount({
        preference: {
          walletUrl:
            process.env.NEXT_PUBLIC_WALLET_URL ??
            "https://keys-dev.coinbase.com/connect",
        },
        appLogoUrl: process.env.NEXT_PUBLIC_APP_LOGO_URL,
        appName: process.env.NEXT_PUBLIC_APP_NAME,
        subAccounts: {
          creation: "on-connect",
          defaultAccount: "sub",
          funding: "manual",
        },
      }),
    ],
    storage: createStorage({
      storage: cookieStorage,
    }),
    ssr: true,
    transports: {
      [base.id]: http(),
      [baseSepolia.id]: http(),
    },
  });
}

declare module "wagmi" {
  interface Register {
    config: ReturnType<typeof getConfig>;
  }
}
