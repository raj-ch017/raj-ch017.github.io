---
published: false  # set to true (and nav: true) to bring the tab back
layout: page
title: notebooks
permalink: /notebooks/
description: jupyter-book list --shelf
nav: false  # hidden until the books are finished (Jan 2027)
nav_order: 5
---

{%- comment -%} The books come from _data/notebooks.yml {%- endcomment -%}
<p class="rt-intro">Jupyter Books I write while I learn. Each one is a set of notebooks you can read in the browser or run yourself.</p>

<div class="rt-shelf" aria-hidden="true">
  {%- for b in site.data.notebooks %}
    {%- assign drop = forloop.index0 | times: 24 %}
    <a class="rt-spine rt-spine-{{ b.status | slugify }}" href="{% if b.url %}{{ b.url }}{% else %}#{{ b.id }}{% endif %}" tabindex="-1" style="height: {{ 280 | minus: drop }}px">
      <span>{{ b.title }}</span>
    </a>
  {%- endfor %}
</div>

<div class="rt-books">
  {%- for b in site.data.notebooks %}
    <article class="rt-book rt-book-{{ b.status | slugify }}" id="{{ b.id }}">
      <span class="rt-book-status">{{ b.status | upcase }}</span>
      <h2>{{ b.title }}</h2>
      <p>{{ b.blurb }}</p>
      {%- if b.url %}
        <a class="rh-more" href="{{ b.url }}">→ read online</a>
      {%- endif %}
    </article>
  {%- endfor %}
</div>
