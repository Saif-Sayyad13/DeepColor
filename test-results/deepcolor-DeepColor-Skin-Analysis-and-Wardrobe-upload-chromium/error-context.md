# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: deepcolor.test.ts >> DeepColor Skin Analysis and Wardrobe upload
- Location: tests/deepcolor.test.ts:7:1

# Error details

```
Test timeout of 180000ms exceeded.
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - generic [ref=e5]:
        - generic [ref=e6]:
          - link "DeepColor Home" [ref=e7] [cursor=pointer]:
            - /url: /
            - generic [ref=e11]: DeepColor
          - tablist [ref=e13]:
            - tab "Skin Analysis" [selected] [ref=e14]
            - tab "Match Garment" [ref=e20]
            - tab "My Wardrobe" [ref=e23]
            - tab "Occasion Outfits" [ref=e27]
        - generic [ref=e31]:
          - button "Profile menu" [ref=e32]:
            - generic [ref=e33]: A
          - button "Command palette (⌘K)" [ref=e35]:
            - generic [ref=e36]: ⌘K
          - button "History" [ref=e37]
    - main [ref=e41]:
      - tabpanel [ref=e42]:
        - generic [ref=e45]:
          - generic [ref=e46]:
            - heading "Skin Tone Analysis" [level=1] [ref=e47]
            - paragraph [ref=e48]: Discover your perfect color palette with AI-powered analysis
          - generic [ref=e49]:
            - generic [ref=e51]:
              - heading "Upload Photo" [level=3] [ref=e56]
              - paragraph [ref=e57]: Supports JPG, PNG, WebP up to 10MB. Paste from clipboard (Cmd+V) also works.
              - generic [ref=e58]:
                - button "Upload Photo" [ref=e59]
                - button "Take Photo" [ref=e64]
            - generic [ref=e68]:
              - heading "Try Sample" [level=4] [ref=e69]
              - generic [ref=e70]:
                - button "Try Sample Ivory Sample" [ref=e71]:
                  - img "Person with ivory skin tone" [ref=e72]
                  - generic [ref=e73]: Ivory Sample
                - button "Try Sample Sand Sample" [ref=e75]:
                  - img "Person with sand skin tone" [ref=e76]
                  - generic [ref=e77]: Sand Sample
                - button "Try Sample Honey Sample" [ref=e79]:
                  - img "Person with honey skin tone" [ref=e80]
                  - generic [ref=e81]: Honey Sample
                - button "Try Sample Caramel Sample" [ref=e83]:
                  - img "Person with caramel skin tone" [ref=e84]
                  - generic [ref=e85]: Caramel Sample
                - button "Try Sample Espresso Sample" [ref=e87]:
                  - img "Person with espresso skin tone" [ref=e88]
                  - generic [ref=e89]: Espresso Sample
    - button "Telemetry details" [ref=e92]:
      - generic [ref=e93]: 100% Private
      - generic [ref=e97]: DEMO
      - generic [ref=e100]: Model Ready
    - dialog "Command palette" [ref=e107]:
      - generic [ref=e108]:
        - textbox "Type a command or search..." [ref=e114]
        - listbox [ref=e121]:
          - generic [ref=e122]:
            - generic [ref=e123]: Shortcuts
            - option "New Analysis Start a new skin tone analysis N" [selected] [ref=e124]:
              - generic [ref=e125]:
                - generic [ref=e126]: New Analysis
                - generic [ref=e127]: Start a new skin tone analysis
              - generic [ref=e128]: "N"
            - option "History Open analysis history H" [ref=e132]:
              - generic [ref=e133]:
                - generic [ref=e134]: History
                - generic [ref=e135]: Open analysis history
              - generic [ref=e136]: H
            - option "Favorites View favorite palettes F" [ref=e140]:
              - generic [ref=e141]:
                - generic [ref=e142]: Favorites
                - generic [ref=e143]: View favorite palettes
              - generic [ref=e144]: F
            - option "Export Export current result E" [ref=e148]:
              - generic [ref=e149]:
                - generic [ref=e150]: Export
                - generic [ref=e151]: Export current result
              - generic [ref=e152]: E
            - option "Help Show keyboard shortcuts ?" [ref=e156]:
              - generic [ref=e157]:
                - generic [ref=e158]: Help
                - generic [ref=e159]: Show keyboard shortcuts
              - generic [ref=e160]: "?"
            - option "Command Palette Open command palette ⌘ K" [ref=e164]:
              - generic [ref=e165]:
                - generic [ref=e166]: Command Palette
                - generic [ref=e167]: Open command palette
              - generic [ref=e168]:
                - generic [ref=e169]: ⌘
                - generic [ref=e170]: K
            - option "Toggle Theme Switch light/dark mode ⌘ ⇧ L" [ref=e173]:
              - generic [ref=e174]:
                - generic [ref=e175]: Toggle Theme
                - generic [ref=e176]: Switch light/dark mode
              - generic [ref=e177]:
                - generic [ref=e178]: ⌘
                - generic [ref=e179]: ⇧
                - generic [ref=e180]: L
            - option "Skin Analysis Switch to Skin Analysis tab 1" [ref=e183]:
              - generic [ref=e184]:
                - generic [ref=e185]: Skin Analysis
                - generic [ref=e186]: Switch to Skin Analysis tab
              - generic [ref=e187]: "1"
            - option "Match Garment Switch to Match Garment tab 2" [ref=e191]:
              - generic [ref=e192]:
                - generic [ref=e193]: Match Garment
                - generic [ref=e194]: Switch to Match Garment tab
              - generic [ref=e195]: "2"
            - option "My Wardrobe Switch to My Wardrobe tab 3" [ref=e199]:
              - generic [ref=e200]:
                - generic [ref=e201]: My Wardrobe
                - generic [ref=e202]: Switch to My Wardrobe tab
              - generic [ref=e203]: "3"
            - option "Occasion Outfits Switch to Occasion Outfits tab 4" [ref=e207]:
              - generic [ref=e208]:
                - generic [ref=e209]: Occasion Outfits
                - generic [ref=e210]: Switch to Occasion Outfits tab
              - generic [ref=e211]: "4"
            - option "Share Story Card Export 9:16 story card for Instagram/WhatsApp S" [ref=e215]:
              - generic [ref=e216]:
                - generic [ref=e217]: Share Story Card
                - generic [ref=e218]: Export 9:16 story card for Instagram/WhatsApp
              - generic [ref=e219]: S
        - paragraph [ref=e224]: ⌘K or Esc to close
    - button "Ask Stylist AI" [ref=e225]
  - region "Notifications alt+T"
  - region "Notifications alt+T"
  - generic [ref=e233] [cursor=pointer]:
    - button "Open Next.js Dev Tools" [ref=e234]
    - generic [ref=e238]:
      - button "Open issues overlay" [ref=e239]:
        - generic [ref=e240]:
          - generic [aria-hidden] [ref=e241]: "0"
          - generic [ref=e242]: "1"
        - generic [ref=e243]: Issue
      - button "Collapse issues badge" [ref=e244]
  - alert [ref=e247]
```