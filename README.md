![screenshot](./assets/images/Lunch%20screen.png)

## Description

Mathid (math+kid) is a fun and engaging math game app built spefically for my kids. It combines learning and play to help them develop their math skills in an interactive and enjoyable way. The game is tailored to their age or knowledge level, making it both challenging and educational. My goal is to create something they genuinely enjoy while fostering a love for math.
<br>
<br>
<b>PS: This app is not in any app store. You would have to build it and install it locally. ENJOY!</b>
<img src="./assets/images/Home screen.png" alt="alt text" width="335" height="whatever"/>
![](https://i.giphy.com/media/v1.Y2lkPTc5MGI3NjExdHB4dDQ1YTZzMWh6eml1eGh4MXhlNm53Ym5oYjF3aW1pc2w1cnVmZSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/FE1kfq8jq5LAfgDp6P/giphy.gif)

## Getting Started

### Dependencies

- **MacOS:**
  - iPad iOS & Android tablet app
- **Windows:**
  - Android tablet app (only)
- React Native 0.89, Xcode 26+, Node 22.11+, CocoaPods, and Yarn.

### Installing

1. Clone or download repo.
2. cd into `Mathid` folder.
3. run `yarn` to install dependencies.
4. run `bundle install` to install CocoaPods.
5. run `cd ios && bundle exec pod install` to install iOS native dependencies.

### Executing program

1. Start Metro with `yarn start`.
2. Run the iOS Simulator build with `yarn ios`.
3. Android: `yarn android`.

`yarn ios` builds for the iOS Simulator, which does not need an Apple provisioning profile.

### Running on a physical iOS device

1. Open `ios/Mathid.xcworkspace` in Xcode.
2. Select the **Mathid** target, then **Signing & Capabilities**.
3. Confirm **Automatically manage signing** is enabled.
4. Choose your Apple Developer **Team**. The project currently lists team `34YN68LP5U`; replace it if that is not your team.
5. Connect the device and run `yarn ios:device`, or press Run in Xcode.

The bundle identifier is `tcm.app.mathid`. Automatic signing will create a development profile for that identifier once a team is selected.

## Help

Any advise for common problems or issues please report under the `issues` tab.

## Authors

[Jimmy De Los Angeles](https://www.linkedin.com/in/jimmydla/)

## License

This project is licensed under the MIT License - see the LICENSE.md file for details

## Acknowledgments

Inspiration, code snippets, etc.

- [Awesome-Readme](https://github.com/matiassingers/awesome-readme)
- [The Coding Machine](https://thecodingmachine.github.io/react-native-boilerplate/)
- [Lottie Files](https://lottiefiles.com/)
