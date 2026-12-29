---
title: "Select the id that begins and ends with certain values"
date: 2015-08-06T14:12:12+02:00
lang: "en"
categories: ["frontend"]
---

CSS selectors have gone a long way from their beginnings. Today you have multiple choices to select elements in the page.  
Today I needed to select all the elements with the id matching this regex:

`fixed_string_(.*)_digit`

But CSS doesn’t let regex. To do this, you can combine these two attribute selectors:  
`    [id^=value] // Element with the id beginning with "value"   [id$=value] // Element with the id ending with "value"    `  
So we have:

```
div[id^=fixed_string_][id$=_digit] {
  color: red;
}
```

Source [https://css-tricks.com/attribute-selectors/](https://css-tricks.com/attribute-selectors/)
