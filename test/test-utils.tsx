import React, { ReactElement, ReactNode } from "react";
import { render as rtlRender, RenderOptions } from "@testing-library/react";
import {
  SessionProvider as RawSessionProvider,
  type SessionProviderProps,
} from "next-auth/react";

interface ProvidersProps {
  children?: ReactNode;
}

// Cast fixes incorrect return type in next-auth beta typings
const SessionProvider =
  RawSessionProvider as unknown as React.ComponentType<SessionProviderProps>;

const render = (
  ui: ReactElement,
  {
    providers,
    ...renderOptions
  }: { providers?: ReactElement<ProvidersProps>[] } & RenderOptions = {}
) => {
  const AllProviders = ({ children }: { children?: ReactNode }) => {
    const defaultProviders = (
      <SessionProvider session={null}>
        {children}
      </SessionProvider>
    );

    const mergedProviders = providers
      ? providers.reduceRight(
          (acc, provider) => React.cloneElement(provider, {}, acc),
          defaultProviders
        )
      : defaultProviders;

    return <>{mergedProviders}</>;
  };

  return rtlRender(ui, { wrapper: AllProviders, ...renderOptions });
};

export * from "@testing-library/react";
export { render };
