# YunUI in Swift

`YunDesign/` is a SwiftUI package for macOS. How its components look is generated from YunUI's own React components, so a
change here reaches it by generating again. What they do (a press, a menu, the focus) is written once in Swift.

```bash
pnpm install && pnpm --filter yunui-site exec playwright install webkit   # once
node swift/index.mjs swift/YunDesign           # write Sources/YunDesign/Generated and COVERAGE.md
node swift/index.mjs swift/YunDesign --check   # fail when they are out of date
node swift/check.mjs swift/YunDesign           # lay every look beside the web's; --sheet file.png shows them, --wrong only those that differ
node --test swift/swift.test.mjs               # the tools
swift test --package-path swift/YunDesign      # the package
```

It needs a Mac with Xcode (Swift 6.2). [COVERAGE.md](COVERAGE.md) says what Swift has of each component.

## How it works

1. **`specs.tsx`** draws a component in every variant, size and state.
2. **`capture.mjs`, `read.js`** read each of them in WebKit, in light, dark and black: the rules it was laid out by ("auto" stays "auto") and its colours. It is read once more under a brand; a colour that changes there follows the app's accent in Swift.
3. **`emit.mjs`** finds the fewest things each value depends on, and writes it as a person would: `HStack`, `padding`, a `switch` over the variant. No layout code of its own runs in an app, but for a caption and value that wrap (`BesideOrBelow`) and a greatest width (`AtMost`).
4. **`check.mjs`** draws all looks again with both, also with words and widths that the generator never saw, and compares them.

## Nothing is left out quietly

- **CSS that isn't known** stops the generator, by name: every property of an element that differs from the browser's default must be known to `read.js`, or be named in the spec's `accept` with what Swift does in its place.
- **A prop, or a word of one, that YunUI gains** stops it too, until `coverage.mjs` says what Swift does about it.

## Another component

Add it to `specs.tsx` and `coverage.mjs`, generate, and run `check.mjs --only Name --sheet out.png`. **Look at the picture**: a size that agrees proves little. Then use `Yun<Name>Skin` in a public view in `YunDesign`, which holds the behaviour (`YunSwitch` is a short example).

What moves by itself (a shimmer, a spinner, a pill that slides between tabs), charts and rich text are not for this: they are written by hand, or shown with the web's own component.

## Known differences

- SwiftUI rounds the width of a text up to a whole point, and the room between lines to one.
- macOS draws letters a little heavier than WebKit does with `antialiased`. Font, size and weight are the same.
- Compared offscreen. Hover, focus and menus in a running app have to be tried by hand.
