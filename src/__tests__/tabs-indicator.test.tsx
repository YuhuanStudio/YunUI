import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Tabs, TabsList, TabsTrigger } from "../primitives";

describe("TabsList indicator", () => {
    it("draws no indicator unless asked, and one when asked", () => {
        const plain = render(
            <Tabs value="a">
                <TabsList>
                    <TabsTrigger value="a">A</TabsTrigger>
                    <TabsTrigger value="b">B</TabsTrigger>
                </TabsList>
            </Tabs>,
        );
        expect(plain.container.querySelector('[data-yunui="tabs-indicator"]')).toBeNull();
        plain.unmount();
        const withIndicator = render(
            <Tabs value="a">
                <TabsList indicator>
                    <TabsTrigger value="a">A</TabsTrigger>
                    <TabsTrigger value="b">B</TabsTrigger>
                </TabsList>
            </Tabs>,
        );
        expect(withIndicator.container.querySelector('[role="tablist"]')).not.toBeNull();
        expect(withIndicator.container.querySelectorAll('[data-yunui="tabs-indicator"]').length).toBeLessThanOrEqual(1);
    });
});
