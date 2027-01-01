---
name: offset-figure
description: "Typeset a large quantitative value with a small offset descriptor and a replaceable supporting illustration."
---

# Number with offset label

Choose a number with a unit a reader recognizes. Decide what the annotation clarifies. Keep prefix, numeric value, suffix and explanation separately addressable so localisation and rounding remain reliable.

## Construction

Measure the formatted number including sign, grouping and currency before placing the annotation. Relate its baseline to the numeral cap height. Place the supporting image beside the numeral or in a spare quadrant. Bound all three items in a shared rectangle, reserve the annotation's width and scale the group to the available space. Use tabular numerals or measure the widest intermediate reading to prevent jumps during a count-up.

## Adapt to the project

Expose value, prefix, suffix, locale, digits, font, weight, labelOffset, labelScale, imageScale, gridSize and duration. Supply transparent artwork and a concise alt label. A small grid is optional. Pull the annotation color from the graphic and test its text against the fill.

## Example

For a print edition, use the actual edition size with a small two-line qualifier and a photograph of the edition stamp. For a currency total, widen the number area and put the unit in the suffix so the label remains descriptive.

## Check

Check 0, negative numbers, a long currency, and the customer’s locale. Give screen readers a single final reading. Keep a still result for reduced motion. Verify actual type metrics again when the web font resolves.

## Reference

A large number, stepped label and small illustration share a grid.

[Mistral AI](https://mistral.ai/) · [Selected source](https://mobbin.com/sites/sections/04bf63dc-f93a-46fb-823f-caf06478e284)

## In a page

Set `captionFont` explicitly when the host uses a different font for units. Otherwise the label inherits the figure font. Keep the unit and number together.
