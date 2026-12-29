---
title: "@return tag for methods returning array of objects"
date: 2017-02-03T22:49:01+01:00
lang: "en"
categories: ["php"]
---

I always wondered how to write the `@return` tag for methods that return an array of objects. Today I discovered that you have to write:

```php
<?php

class AnotherClass {

  /**
   * @return MyClass[]
   */
  public function getClasses() {
    // logic here
    return $array_of_classes;
  }
}
```

You can read [the relevant docs here](https://phpdoc.org/docs/latest/references/phpdoc/types.html#arrays).
