---
title: Developers
lead: x
---
<div class="wrap hero">
<p class="eyebrow">EXO for developers</p>
<h1>Build programs that <em>drive a console.</em></h1>
<p class="lede">Your program on the PC, the player's own controller, and the ZeroStick EXO between them and the console. Write a script, a vision program, an accessibility tool or a full app. The controller the player likes, the language you know, your own business.</p>
<p class="zsdd-compat">Compatible with most GPC scripts written for the Titan Two<a href="#zsdd-fn" class="zsdd-fnref" aria-label="footnote">*</a></p>
<div class="cta"><a class="btn primary" href="@quickstart">Your first program, in ten minutes</a><a class="btn ghost" href="@add-exo">Add EXO to a program you have</a></div>
<div class="stats" role="list">
<div class="stat" role="listitem"><b>5 languages</b><span>Python, JavaScript, C, C++ and C#</span></div>
<div class="stat" role="listitem"><b>No EXO needed</b><span>a simulated EXO runs on your PC while you build</span></div>
<div class="stat" role="listitem"><b>One call</b><span>signs the player in. You write no account code.</span></div>
<div class="stat" role="listitem"><b>No cut</b><span>your price, your site, your customers</span></div>
</div>
</div>

<section class="s" id="how"><div class="wrap">
<h2>How it fits together</h2>
<p class="sub">Your program talks to the EXO Runtime, a small free program on the player's PC. The Runtime talks to the EXO. You never touch a cable, a port or a password.</p>

@flow map | The player's controller always reaches the console through the EXO, with or without your program.

</div></section>

<section class="s" id="build"><div class="wrap">
<h2>What you can build</h2>
<p class="sub">Three kinds of program. Mix them as you like.</p>
<div class="grid g3">
<div class="card"><span class="tag ac">On the EXO</span><h3>GPC scripts</h3><p>Small programs that run on the EXO itself, a thousand times a second. They read the controller and change what the console gets. They keep working with the PC off.</p><p><a href="@capture-cv#gpc">Write a script</a></p></div>
<div class="card"><span class="tag ac">On the PC</span><h3>Computer vision</h3><p>Your Python looks at the game's picture and sends up to 255 bytes a frame to a script on the EXO. Write and test both halves in EXO Studio.</p><p><a href="@capture-cv">Scripts and computer vision</a></p></div>
<div class="card"><span class="tag ac">Your own app</span><h3>Programs with the EXO SDK</h3><p>Send input, install scripts, send vision data and read the controller back, from a program with your name on it.</p><p><a href="@quickstart">Your first program</a></p></div>
</div>
</div></section>

<section class="s" id="why"><div class="wrap">
<h2>Why build for the EXO</h2>
<div class="grid g2">
<div class="card"><h3>Keep one version</h3><p>GPC scripts, GCV-style workers and HID programs carry over with few changes, often one line. One program can drive the EXO and the device you support today.</p><p><a href="@porting">Porting guide</a></p></div>
<div class="card"><h3>The same timing</h3><p>We ran self-checking scripts on a real EXO and on the reference GPC2 hardware and compared every report: 174 of 174 were the same. <a href="@capture-cv#measured">What was measured</a></p></div>
<div class="card"><h3>Your customers stay yours</h3><p>Sell where you like, protect your code how you like. We run no store and take no cut. The sign-in gives you an id for each player and nothing else.</p></div>
<div class="card"><h3>Useful to more people</h3><p>EXO players include people with limited hand movement. Tools that ask for fewer presses or less precision are what the EXO was made for.</p></div>
</div>
</div></section>

<section class="s" id="promises"><div class="wrap">
<h2>What we promise</h2>
<div class="card promise">
<ul class="ticks">
<li><b>No kill switch.</b> Nothing in the Runtime or on our servers can turn your program off, slow it down or refuse it by name.</li>
<li><b>No permission needed.</b> No key, review or fee to publish.</li>
<li><b>The Runtime API is frozen.</b> Within version 1 we only add. A program you ship today keeps its calls.</li>
<li><b>The EXO works without a PC.</b> Players need no subscription, and no account to play. PC programs need one free sign-in.</li>
</ul>
</div>
</div></section>

<section class="s" id="docs"><div class="wrap">
<h2>Find your page</h2>
<div class="grid g3 docs">
<a class="card" href="@quickstart"><h3>Your first program</h3><p>Hold a button on the console from Python, JavaScript, C, C++ or C#.</p></a>
<a class="card" href="@tutorial"><h3>A complete program</h3><p>Vision data, a script, the controller read back, and a clean restart.</p></a>
<a class="card" href="@test-without-exo"><h3>Test without an EXO</h3><p>The simulated EXO, step by step.</p></a>
<a class="card" href="@sign-in"><h3>Player sign-in</h3><p>What the player sees and what you get.</p></a>
<a class="card" href="@capture-cv"><h3>Scripts and computer vision</h3><p>GPC, GCV and EXO Studio's tools for both.</p></a>
<a class="card" href="@porting"><h3>Porting guide</h3><p>From HID code, a bridge class or a GCV worker.</p></a>
<a class="card" href="@testing"><h3>Errors and reconnecting</h3><p>Every error code with its fix.</p></a>
<a class="card" href="@packaging"><h3>Packaging and publishing</h3><p>What to ship and what players install.</p></a>
<a class="card" href="@downloads"><h3>Downloads</h3><p>The Runtime, the SDK and the tools.</p></a>
</div>
<p style="margin-top:22px">Reference: <a href="@api-python">Python</a>, <a href="@api-js">JavaScript</a>, <a href="@api-c">C</a>, <a href="@api-cpp">C++</a>, <a href="@api-csharp">C#</a>, <a href="@api-gpc-gcv">GPC and GCV</a>. Listed developers: <a href="@trusted">Trusted Developers</a>.</p>
</div></section>
