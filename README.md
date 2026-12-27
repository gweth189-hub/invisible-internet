# The Invisible Internet

# The Invisible Internet

A small 3D scene that follows one website request out of a browser, past a DNS lookup to a web server, and back home in 12 steps.


## What it shows

The project demonstrates a simplified journey of a website request, from a browser through a home router and internet service provider, to a DNS server and eventually a web server. It also shows how the response travels back to the browser.

The 3D environment includes computers, a mobile device, routers, DNS servers and a data centre.

## Getting around the scene

- Drag across the scene to rotate the network.
- Scroll to zoom in and out.
- Select a device to learn about its role.
- Use Start, Pause, Resume and Reset to control the simulated journey.
- Watch the animated signals travel along network connections.

## Built with

- HTML
- CSS
- JavaScript
- Three.js
- Three.js OrbitControls
- Three.js CSS2DRenderer

## Run locally

1. Clone or download this repository.
2. Open the project folder in a terminal.
3. Start a local server:

   `py -m http.server 8000`

4. Open `http://localhost:8000` in your browser.

An internet connection is required because Three.js and the fonts are loaded from external CDNs.

## Current limitations

This is an educational simulation, not a live network monitor. The DNS lookup, packet movement and server response are simulated. It does not perform real DNS resolution, send actual website requests or run a live traceroute.

The mobile device and data centre are included in the network visualization but are not currently part of the animated request route. A TLS handshake is also not yet implemented.

## AI assistance disclosure

I used ChatGPT  during development. It generated a few portions of the  CSS and JavaScript, helped explain code, suggested changes and assisted with debugging the Three.js setup. I chose the visual direction, made project decisions, assembled the files and tested the simulation locally. I am continuing to study and review the generated code so I can understand and improve the implementation.
