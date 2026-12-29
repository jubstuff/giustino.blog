---
title: "Fixing ActiveRecord::NoDatabaseError in Rails"
date: 2016-09-01T20:03:51+02:00
lang: "en"
categories: ["ruby"]
tags: ["rails"]
---

If you get this error:

```
rails aborted!
ActiveRecord::NoDatabaseError: FATAL:  database "students_development" does not exist
```

while trying to run `rails db:migrate` or create a scaffold, remember to run:

```
$ rails db:create
```

before going on
