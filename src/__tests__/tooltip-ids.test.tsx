// The server and the browser may not see the same children (a tooltip written by a server component reaches the
// browser as lazy references), so one may rest and the other not. The ids under the trigger must not depend on it.
import { useId } from "react";
import { renderToString } from "react-dom/server";
import * as Radix from "@radix-ui/react-tooltip";
import { expect, it } from "vitest";
import { Tooltip, TooltipContent, TooltipTrigger } from "../index";

function Child(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return <button {...props} id={useId()}>x</button>;
}
const ids = (html: string) => html.match(/ id="[^"]*"/)![0];

it("gives the trigger's child the id it gets under Radix's own root", () => {
    const resting = renderToString(<Tooltip><TooltipTrigger asChild><Child /></TooltipTrigger><TooltipContent>t</TooltipContent></Tooltip>);
    const eager = renderToString(<Radix.Provider><Radix.Root><Radix.Trigger asChild><Child /></Radix.Trigger><TooltipContent>t</TooltipContent></Radix.Root></Radix.Provider>);
    expect(ids(resting)).toBe(ids(eager));
});
