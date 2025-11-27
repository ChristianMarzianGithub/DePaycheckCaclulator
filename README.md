# DePaycheckCaclulator

A static React-powered tool to approximate the German net salary including social contributions and church tax options. The calculator works without a bundler and loads React via CDN, making it easy to serve from any static host.

## Features

- Capture all key payroll inputs: Abrechnungszeitraum, Abrechnungsjahr, Geldwerter Vorteil, jährlicher Steuerfreibetrag, Steuerklasse, Kirchensteuer, Bundesland, Alter, Kinderstatus, Krankenversicherungstyp mit Zusatzbeitrag, Renten- und Arbeitslosenversicherung.
- Left and right ad placeholders sized for future Google AdSense slots.
- Breakdown of monthly deductions and net income for both monthly and yearly periods.
- Resilient calculation helpers with Node-based tests.

## Development

1. Start a simple static server (Python is available by default):
   ```bash
   npm run start
   ```
   Then open http://localhost:4173 in your browser.

2. Run the tests:
   ```bash
   npm test
   ```

No dependency installation is required; the project avoids external packages.

## Notes

The calculation logic is intentionally simplified for demonstration purposes and should not replace professional payroll or tax advice.
