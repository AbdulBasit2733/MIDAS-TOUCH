"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { ArrowSquareOut } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function SettingsView() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Appearance</CardTitle>
          <CardDescription>
            Choose how the A.F.E Admin portal renders on this device.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {(["light", "dark", "system"] as const).map((mode) => (
            <Button
              key={mode}
              variant={theme === mode ? "default" : "outline"}
              className="capitalize"
              onClick={() => setTheme(mode)}
            >
              {mode}
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Google Play Compliance Links</CardTitle>
          <CardDescription>
            Enter these hosted URLs in Google Play Console and link them from A.F.E-App.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {[
            { label: "Privacy Policy", href: "/privacy" },
            { label: "Terms & Conditions", href: "/terms" },
            { label: "Public Account Deletion", href: "/user/delete-account" },
          ].map((item) => (
            <div
              key={item.href}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div>
                <p className="font-medium">{item.label}</p>
                <code className="font-mono text-xs text-muted-foreground">
                  {item.href}
                </code>
              </div>
              <Button
                variant="outline"
                size="sm"
                render={<Link href={item.href} target="_blank" />}
              >
                Open
                <ArrowSquareOut className="size-3.5" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
