"use client";

import { useMutation } from "@tanstack/react-query";
import type { UseMutationResult } from "@tanstack/react-query";
import { formatEther, formatUnits } from "viem";
import {
  useAccount,
  useBalance,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";

// Account row component
function AccountRow({
  label,
  address,
  isBaseSepolia,
  usdcAddress,
  ethFaucetMutation,
  usdcFaucetMutation,
}: {
  label: string;
  address: `0x${string}`;
  isBaseSepolia: boolean;
  usdcAddress: string;
  ethFaucetMutation: UseMutationResult<unknown, Error, string, unknown>;
  usdcFaucetMutation: UseMutationResult<unknown, Error, string, unknown>;
}) {
  // Get ETH balance
  const ethBalance = useBalance({
    address: address,
  });

  // Get USDC balance
  const usdcBalance = useBalance({
    address: address,
    token: usdcAddress as `0x${string}`,
  });

  return (
    <tr>
      <td
        style={{
          border: "1px solid #444",
          padding: "0.75rem",
        }}
      >
        <strong>{label}</strong>
      </td>
      <td
        style={{
          border: "1px solid #444",
          padding: "0.75rem",
          fontFamily: "monospace",
        }}
      >
        {address}
      </td>
      <td
        style={{
          border: "1px solid #444",
          padding: "0.75rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <span>
            {ethBalance.isLoading
              ? "Loading..."
              : ethBalance.data
              ? `${formatEther(ethBalance.data.value)} ${
                  ethBalance.data.symbol
                }`
              : "N/A"}
          </span>
          <button
            type="button"
            onClick={() => ethBalance.refetch()}
            disabled={ethBalance.isRefetching}
            style={{
              cursor: "pointer",
              background: "none",
              border: "none",
              fontSize: "1.2rem",
              padding: "0.25rem",
              opacity: ethBalance.isRefetching ? 0.5 : 1,
            }}
            title="Refresh balance"
          >
            ↻
          </button>
        </div>
      </td>
      <td
        style={{
          border: "1px solid #444",
          padding: "0.75rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <span>
            {usdcBalance.isLoading
              ? "Loading..."
              : usdcBalance.data
              ? `${formatUnits(usdcBalance.data.value, 6)} ${
                  usdcBalance.data.symbol
                }`
              : "N/A"}
          </span>
          <button
            type="button"
            onClick={() => usdcBalance.refetch()}
            disabled={usdcBalance.isRefetching}
            style={{
              cursor: "pointer",
              background: "none",
              border: "none",
              fontSize: "1.2rem",
              padding: "0.25rem",
              opacity: usdcBalance.isRefetching ? 0.5 : 1,
            }}
            title="Refresh balance"
          >
            ↻
          </button>
        </div>
      </td>
      {isBaseSepolia && (
        <td
          style={{
            border: "1px solid #444",
            padding: "0.75rem",
          }}
        >
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              onClick={() => ethFaucetMutation.mutate(address)}
              disabled={ethFaucetMutation.isPending}
            >
              {ethFaucetMutation.isPending ? "Requesting..." : "Request ETH"}
            </button>
            <button
              type="button"
              onClick={() => usdcFaucetMutation.mutate(address)}
              disabled={usdcFaucetMutation.isPending}
            >
              {usdcFaucetMutation.isPending ? "Requesting..." : "Request USDC"}
            </button>
          </div>
        </td>
      )}
    </tr>
  );
}

function App() {
  const account = useAccount();
  const { connectors, connect } = useConnect();
  const { disconnect } = useDisconnect();
  const { chains, switchChain } = useSwitchChain();

  // Sub Account is first because it is the default account in wagmi.ts
  const [subAddress, universalAddress] = account.addresses ?? [];

  // Check if on Base Sepolia (faucet only available there)
  const isBaseSepolia = account.chainId === 84532;

  // USDC contract addresses
  const USDC_BASE_SEPOLIA = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
  const USDC_BASE = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

  // Get the correct USDC address based on chain
  const usdcAddress = isBaseSepolia ? USDC_BASE_SEPOLIA : USDC_BASE;

  // Define accounts with labels
  const accounts = [
    { label: "Sub Account", address: subAddress },
    { label: "Universal Account", address: universalAddress },
  ];

  // Mutation for requesting ETH faucet funds
  const ethFaucetMutation = useMutation({
    mutationFn: async (address: string) => {
      const response = await fetch("/api/faucet", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ address }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to request ETH");
      }

      return response.json();
    },
  });

  // Mutation for requesting USDC faucet funds
  const usdcFaucetMutation = useMutation({
    mutationFn: async (address: string) => {
      const response = await fetch("/api/faucet-usdc", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ address }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to request USDC");
      }

      return response.json();
    },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        gap: "1rem",
      }}
    >
      {account.status === "connected" ? (
        <>
          <table
            style={{
              borderCollapse: "collapse",
              border: "1px solid #444",
              marginBottom: "1rem",
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    border: "1px solid #444",
                    padding: "0.75rem",
                    textAlign: "left",
                    backgroundColor: "rgba(128, 128, 128, 0.2)",
                  }}
                >
                  Account Type
                </th>
                <th
                  style={{
                    border: "1px solid #444",
                    padding: "0.75rem",
                    textAlign: "left",
                    backgroundColor: "rgba(128, 128, 128, 0.2)",
                  }}
                >
                  Address
                </th>
                <th
                  style={{
                    border: "1px solid #444",
                    padding: "0.75rem",
                    textAlign: "left",
                    backgroundColor: "rgba(128, 128, 128, 0.2)",
                  }}
                >
                  ETH Balance
                </th>
                <th
                  style={{
                    border: "1px solid #444",
                    padding: "0.75rem",
                    textAlign: "left",
                    backgroundColor: "rgba(128, 128, 128, 0.2)",
                  }}
                >
                  USDC Balance
                </th>
                {isBaseSepolia && (
                  <th
                    style={{
                      border: "1px solid #444",
                      padding: "0.75rem",
                      textAlign: "left",
                      backgroundColor: "rgba(128, 128, 128, 0.2)",
                    }}
                  >
                    Faucet
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {accounts.map(({ label, address }) => (
                <AccountRow
                  key={address}
                  label={label}
                  address={address}
                  isBaseSepolia={isBaseSepolia}
                  usdcAddress={usdcAddress}
                  ethFaucetMutation={ethFaucetMutation}
                  usdcFaucetMutation={usdcFaucetMutation}
                />
              ))}
            </tbody>
          </table>

          {ethFaucetMutation.isError && (
            <div style={{ color: "red" }}>
              ETH Error: {ethFaucetMutation.error?.message}
            </div>
          )}

          {usdcFaucetMutation.isError && (
            <div style={{ color: "red" }}>
              USDC Error: {usdcFaucetMutation.error?.message}
            </div>
          )}

          {ethFaucetMutation.isSuccess && (
            <div style={{ color: "green" }}>ETH requested successfully!</div>
          )}

          {usdcFaucetMutation.isSuccess && (
            <div style={{ color: "green" }}>USDC requested successfully!</div>
          )}

          {!isBaseSepolia && (
            <div style={{ color: "orange", fontSize: "0.9rem" }}>
              ℹ️ Faucet is only available on Base Sepolia. Please switch chains
              to request test funds.
            </div>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              marginTop: "1rem",
            }}
          >
            <strong>Chain:</strong>
            <select
              value={account.chainId}
              onChange={(e) =>
                switchChain({ chainId: Number(e.target.value) as 8453 | 84532 })
              }
              style={{
                padding: "0.5rem",
                borderRadius: "4px",
                border: "1px solid #ccc",
              }}
            >
              {chains.map((chain) => (
                <option key={chain.id} value={chain.id}>
                  {chain.name}
                </option>
              ))}
            </select>
          </div>

          <button type="button" onClick={() => disconnect()}>
            Disconnect
          </button>
        </>
      ) : (
        connectors
          .filter((connector) => connector.id === "baseAccount")
          .map((connector) => (
            <button
              key={connector.uid}
              onClick={() => connect({ connector })}
              type="button"
            >
              Connect with Base Account
            </button>
          ))
      )}
    </div>
  );
}

export default App;
