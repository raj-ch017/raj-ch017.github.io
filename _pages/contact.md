---
layout: page
title: contact
permalink: /contact/
description: finger rajdeep
nav: true
nav_order: 6
---

{%- assign s = site.data.socials -%}
<div class="rt-finger">
  <dl>
    <dt>Login:</dt>
    <dd>{{ s.github_username }}</dd>
    <dt>Name:</dt>
    <dd>{{ site.first_name }} {{ site.last_name }}</dd>
    <dt>Office:</dt>
    <dd>EMBL Rome · Gross Group</dd>
    {%- if s.email %}
      <dt>Mail:</dt>
      <dd><a href="mailto:{{ s.email | encode_email }}">{{ s.email }}</a></dd>
    {%- endif %}
    {%- if s.github_username %}
      <dt>GitHub:</dt>
      <dd><a href="https://github.com/{{ s.github_username }}" rel="me">github.com/{{ s.github_username }}</a></dd>
    {%- endif %}
    {%- if s.linkedin_username %}
      <dt>LinkedIn:</dt>
      <dd><a href="https://www.linkedin.com/in/{{ s.linkedin_username }}" rel="me">linkedin.com/in/{{ s.linkedin_username }}</a></dd>
    {%- endif %}
    <dt>Plan:</dt>
    <dd>{{ site.contact_note }}<span class="rt-cursor" aria-hidden="true"></span></dd>
  </dl>

  <div class="rt-finger-actions">
    {%- if s.email %}
      <a class="rt-btn rt-btn-solid" href="mailto:{{ s.email | encode_email }}">[ write me an email ]</a>
    {%- endif %}
    <a class="rt-btn" href="{{ '/cv/' | relative_url }}">[ open CV ]</a>
  </div>
</div>
