import type { Language } from '@/types';
import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';

// ---- Translation Keys ----
export type TranslationKey =
  // Common
  | 'app.name'
  | 'app.tagline'
  | 'common.save'
  | 'common.cancel'
  | 'common.delete'
  | 'common.edit'
  | 'common.close'
  | 'common.loading'
  | 'common.error'
  | 'common.retry'
  | 'common.next'
  | 'common.previous'
  | 'common.done'
  | 'common.skip'
  | 'common.continue'
  | 'common.back'
  | 'common.confirm'
  | 'common.yes'
  | 'common.no'
  | 'common.ok'
  // Navigation
  | 'nav.skinAnalysis'
  | 'nav.matchGarment'
  | 'nav.myWardrobe'
  | 'nav.occasionOutfits'
  | 'nav.history'
  | 'nav.settings'
  | 'nav.profile'
  // Skin Analysis
  | 'skinAnalysis.title'
  | 'skinAnalysis.subtitle'
  | 'skinAnalysis.uploadImage'
  | 'skinAnalysis.takePhoto'
  | 'skinAnalysis.trySample'
  | 'skinAnalysis.analyzing'
  | 'skinAnalysis.detectingFace'
  | 'skinAnalysis.preprocessing'
  | 'skinAnalysis.generatingPalette'
  | 'skinAnalysis.complete'
  | 'skinAnalysis.loadingModel'
  | 'skinAnalysis.completeStage'
  | 'skinAnalysis.resultsTitle'
  | 'skinAnalysis.glowColors'
  | 'skinAnalysis.avoidColors'
  | 'skinAnalysis.skinDepth'
  | 'skinAnalysis.undertone'
  | 'skinAnalysis.contrast'
  | 'skinAnalysis.confidence'
  | 'skinAnalysis.export'
  | 'skinAnalysis.share'
  | 'skinAnalysis.newAnalysis'
  // Match Garment
  | 'matchGarment.title'
  | 'matchGarment.subtitle'
  | 'matchGarment.selectShirt'
  | 'matchGarment.selectPant'
  | 'matchGarment.uploadShirt'
  | 'matchGarment.uploadPant'
  | 'matchGarment.pickColor'
  | 'matchGarment.bestMatches'
  | 'matchGarment.harmonyScore'
  | 'matchGarment.outfitPreview'
  | 'matchGarment.swapItems'
  | 'matchGarment.uploadZoneProcessing'
  | 'matchGarment.uploadZoneTitle'
  | 'matchGarment.uploadZoneDescription'
  | 'matchGarment.uploadZoneExtract'
  | 'matchGarment.pickColorLabel'
  | 'matchGarment.wardrobeLabel'
  | 'matchGarment.noItemsInWardrobe'
  | 'matchGarment.addToWardrobe'
  | 'matchGarment.selectGarmentOrColor'
  | 'matchGarment.selectGarmentOrColorDesc'
  | 'matchGarment.analyzingColors'
  | 'matchGarment.noMatchesFound'
  | 'matchGarment.addItemsToWardrobe'
  | 'matchGarment.yourItem'
  | 'matchGarment.change'
  | 'matchGarment.bestMatching'
  | 'matchGarment.sortedByHarmony'
  | 'matchGarment.showMoreMatches'
  | 'matchGarment.shirtsTops'
  | 'matchGarment.pantsBottoms'
  | 'matchGarment.colorPicker'
  | 'matchGarment.myWardrobe'
  | 'matchGarment.camera'
  | 'matchGarment.yourItems'
  | 'matchGarment.uploadNew'
  | 'matchGarment.noItemsYet'
  | 'matchGarment.addItemsToMatch'
  | 'matchGarment.uploadFirstItem'
  | 'matchGarment.scanWithCamera'
  | 'matchGarment.takePhotoDesc'
  | 'matchGarment.openCamera'
  | 'matchGarment.capturedColor'
  | 'matchGarment.retake'
  | 'matchGarment.saveToWardrobe'
  | 'matchGarment.useForMatching'
  | 'matchGarment.processing'
  | 'matchGarment.shirt'
  | 'matchGarment.pant'
  | 'matchGarment.toYourWardrobe'
  | 'matchGarment.inWardrobe'
  | 'matchGarment.toExtractColor'
  | 'matchGarment.yet'
  // Wardrobe
  | 'wardrobe.title'
  | 'wardrobe.subtitle'
  | 'wardrobe.addItem'
  | 'wardrobe.uploadPhoto'
  | 'wardrobe.tops'
  | 'wardrobe.bottoms'
  | 'wardrobe.layers'
  | 'wardrobe.footwear'
  | 'wardrobe.emptyState'
  | 'wardrobe.loadSamples'
  | 'wardrobe.itemUploaded'
  | 'wardrobe.itemDeleted'
  | 'wardrobe.itemAdded'
  | 'wardrobe.itemUpdated'
  | 'wardrobe.cameraError'
  | 'wardrobe.saveError'
  | 'wardrobe.category'
  | 'wardrobe.color'
  | 'wardrobe.tags'
  | 'wardrobe.favorite'
  // Occasion Outfits
  | 'occasion.title'
  | 'occasion.subtitle'
  | 'occasion.selectOccasion'
  | 'occasion.generateOutfits'
  | 'occasion.bestOutfits'
  | 'occasion.explanation'
  | 'occasion.storeSuggestions'
  | 'occasion.glowColors'
  | 'occasion.requiredItems'
  // Onboarding
  | 'onboarding.welcome'
  | 'onboarding.choosePath'
  | 'onboarding.demoMale'
  | 'onboarding.demoFemale'
  | 'onboarding.createProfile'
  | 'onboarding.verifyPhone'
  | 'onboarding.complete'
  | 'onboarding.name'
  | 'onboarding.email'
  | 'onboarding.phone'
  | 'onboarding.gender'
  | 'onboarding.consent'
  | 'onboarding.sendOTP'
  | 'onboarding.verifyOTP'
  | 'onboarding.resendOTP'
  | 'onboarding.otpSent'
  | 'onboarding.enterOTP'
  | 'onboarding.welcomeTitle'
  | 'onboarding.welcomeSubtitle'
  | 'onboarding.welcomeDescription'
  | 'onboarding.privacyNote'
  | 'onboarding.getStarted'
  | 'onboarding.choosePathTitle'
  | 'onboarding.choosePathSubtitle'
  | 'onboarding.exploreDemoMale'
  | 'onboarding.exploreDemoMaleDesc'
  | 'onboarding.exploreDemoFemale'
  | 'onboarding.exploreDemoFemaleDesc'
  | 'onboarding.createProfileBtn'
  | 'onboarding.createProfileDesc'
  | 'onboarding.back'
  | 'onboarding.createProfileTitle'
  | 'onboarding.createProfileSubtitle'
  | 'onboarding.nameLabel'
  | 'onboarding.namePlaceholder'
  | 'onboarding.emailLabel'
  | 'onboarding.emailPlaceholder'
  | 'onboarding.phoneLabel'
  | 'onboarding.phonePlaceholder'
  | 'onboarding.phoneHint'
  | 'onboarding.genderLabel'
  | 'onboarding.genderMale'
  | 'onboarding.genderFemale'
  | 'onboarding.genderUnisex'
  | 'onboarding.consentLabel'
  | 'onboarding.privacyLink'
  | 'onboarding.continue'
  | 'onboarding.verifyPhoneTitle'
  | 'onboarding.verifyPhoneSubtitle'
  | 'onboarding.otpSentTo'
  | 'onboarding.otpDigitsLabel'
  | 'onboarding.resendIn'
  | 'onboarding.resendCode'
  | 'onboarding.verifyAndContinue'
  | 'onboarding.changeNumber'
  | 'onboarding.demoModeOTP'
  | 'onboarding.completeTitle'
  | 'onboarding.completeSubtitle'
  | 'onboarding.enterDeepColor'
  // Profile
  | 'profile.title'
  | 'profile.switchProfile'
  | 'profile.addProfile'
  | 'profile.editProfile'
  | 'profile.deleteProfile'
  | 'profile.preferences'
  | 'profile.theme'
  | 'profile.language'
  | 'profile.reduceMotion'
  | 'profile.autoSave'
  | 'profile.cameraEnabled'
  | 'profile.exportData'
  | 'profile.deleteData'
  | 'profile.demoReset'
  | 'profile.demoBadge'
  | 'profile.editProfileMenu'
  | 'profile.resetDemoMenu'
  | 'profile.exportDataMenu'
  | 'profile.exporting'
  | 'profile.deleteAllData'
  | 'profile.switchAccount'
  | 'profile.noProfiles'
  | 'profile.addProfileMenu'
  | 'profile.signOut'
  | 'profile.editProfileTitle'
  | 'profile.nameLabel'
  | 'profile.genderLabel'
  | 'profile.genderMale'
  | 'profile.genderFemale'
  | 'profile.genderAll'
  | 'profile.cancel'
  | 'profile.save'
  | 'profile.deleteConfirmTitle'
  | 'profile.deleteConfirmMessage'
  | 'profile.deletePermanently'
  // Settings
  | 'settings.title'
  | 'settings.general'
  | 'settings.appearance'
  | 'settings.data'
  | 'settings.about'
  | 'settings.version'
  // Telemetry
  | 'telemetry.localOnly'
  | 'telemetry.privacy'
  | 'telemetry.modelCached'
  | 'telemetry.inferenceTime'
  | 'telemetry.private'
  | 'telemetry.modelReady'
  | 'telemetry.loading'
  | 'telemetry.cached'
  | 'telemetry.modelLoadTime'
  | 'telemetry.lastInference'
  | 'telemetry.computeBackend'
  | 'telemetry.modelCachedLabel'
  | 'telemetry.privacyLabel'
  | 'telemetry.localOnlyLabel'
  | 'telemetry.networkLabel'
  | 'telemetry.networkLatency'
  // Skin tones
  | 'skinDepth.ivory'
  | 'skinDepth.sand'
  | 'skinDepth.honey'
  | 'skinDepth.caramel'
  | 'skinDepth.espresso'
  // Undertones
  | 'undertone.cool'
  | 'undertone.warm'
  | 'undertone.neutral'
  | 'undertone.olive'
  // Contrast
  | 'contrast.low'
  | 'contrast.medium'
  | 'contrast.high'
  // Categories
  | 'category.top'
  | 'category.bottom'
  | 'category.layer'
  | 'category.footwear'
  // Occasions
  | 'occasion.college-fit'
  | 'occasion.placement-interview'
  | 'occasion.date-night'
  | 'occasion.shaadi-festive'
  | 'occasion.party-night-out'
  | 'occasion.navratri'
  | 'occasion.diwali'
  | 'occasion.holi'
  | 'occasion.eid'
  | 'occasion.karwa-chauth'
  | 'occasion.pongal'
  | 'occasion.onam'
  // Gender
  | 'gender.male'
  | 'gender.female'
  | 'gender.unisex'
  // Errors
  | 'error.cameraPermission'
  | 'error.imageUpload'
  | 'error.analysisFailed'
  | 'error.noFaceDetected'
  | 'error.blurryImage'
  | 'error.overexposed'
  | 'error.insufficientSkinPixels'
  | 'error.invalidPhone'
  | 'error.otpExpired'
  | 'error.otpInvalid'
  | 'error.otpMaxAttempts'
  | 'error.storageUnavailable'
  | 'error.networkError'
  // Success
  | 'success.analysisComplete'
  | 'success.itemSaved'
  | 'success.itemDeleted'
  | 'success.profileCreated'
  | 'success.profileUpdated'
  | 'success.dataExported'
  | 'success.otpSent'
  | 'success.otpVerified'
  // Chat
  | 'chat.title'
  | 'chat.open'
  | 'chat.close'
  | 'chat.placeholder'
  | 'chat.suggestions'
  | 'chat.disclaimer'
  | 'chat.noAnalysis';

export type Translations = Record<TranslationKey, string>;

// ---- English Translations ----
export const translationsEn: Translations = {
  // Common
  'app.name': 'DeepColor',
  'app.tagline': 'AI Fashion Stylist & Wardrobe Color-Matching',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.delete': 'Delete',
  'common.edit': 'Edit',
  'common.close': 'Close',
  'common.loading': 'Loading...',
  'common.error': 'Error',
  'common.retry': 'Retry',
  'common.next': 'Next',
  'common.previous': 'Previous',
  'common.done': 'Done',
  'common.skip': 'Skip',
  'common.continue': 'Continue',
  'common.back': 'Back',
  'common.confirm': 'Confirm',
  'common.yes': 'Yes',
  'common.no': 'No',
  'common.ok': 'OK',
  // Navigation
  'nav.skinAnalysis': 'Skin Analysis',
  'nav.matchGarment': 'Match Garment',
  'nav.myWardrobe': 'My Wardrobe',
  'nav.occasionOutfits': 'Occasion Outfits',
  'nav.history': 'History',
  'nav.settings': 'Settings',
  'nav.profile': 'Profile',
  // Skin Analysis
  'skinAnalysis.title': 'Skin Tone Analysis',
  'skinAnalysis.subtitle': 'Discover your perfect color palette with AI-powered analysis',
  'skinAnalysis.uploadImage': 'Upload Photo',
  'skinAnalysis.takePhoto': 'Take Photo',
  'skinAnalysis.trySample': 'Try Sample',
  'skinAnalysis.analyzing': 'Analyzing...',
  'skinAnalysis.detectingFace': 'Detecting Face...',
  'skinAnalysis.preprocessing': 'Preprocessing Image...',
  'skinAnalysis.generatingPalette': 'Generating Palette...',
  'skinAnalysis.complete': 'Analysis Complete!',
  'skinAnalysis.loadingModel': 'Loading Model',
  'skinAnalysis.completeStage': 'Complete',
  'skinAnalysis.resultsTitle': 'Your Color Profile',
  'skinAnalysis.glowColors': 'Colors That Make You Glow',
  'skinAnalysis.avoidColors': 'Colors That Wash You Out',
  'skinAnalysis.skinDepth': 'Skin Depth',
  'skinAnalysis.undertone': 'Undertone',
  'skinAnalysis.contrast': 'Contrast Level',
  'skinAnalysis.confidence': 'Confidence',
  'skinAnalysis.export': 'Export Results',
  'skinAnalysis.share': 'Share',
  'skinAnalysis.newAnalysis': 'New Analysis',
  // Match Garment
  'matchGarment.title': 'Match a Garment',
  'matchGarment.subtitle': 'Find the perfect pants for your shirt (or vice versa)',
  'matchGarment.selectShirt': 'Select Shirt',
  'matchGarment.selectPant': 'Select Pant',
  'matchGarment.uploadShirt': 'Upload Shirt Photo',
  'matchGarment.uploadPant': 'Upload Pant Photo',
  'matchGarment.pickColor': 'Pick Color',
  'matchGarment.bestMatches': 'Best Matching Items',
  'matchGarment.harmonyScore': 'Harmony Score',
  'matchGarment.outfitPreview': 'Outfit Preview',
  'matchGarment.swapItems': 'Swap',
  'matchGarment.uploadZoneProcessing': 'Processing...',
  'matchGarment.uploadZoneTitle': 'Upload a',
  'matchGarment.uploadZoneDescription': 'Drag & drop or click to select an image',
  'matchGarment.uploadZoneExtract': 'We\'ll extract the dominant color automatically',
  'matchGarment.pickColorLabel': 'Pick a Color',
  'matchGarment.wardrobeLabel': 'Or Choose from Your Wardrobe',
  'matchGarment.noItemsInWardrobe': 'No',
  'matchGarment.addToWardrobe': 'Add to Wardrobe',
  'matchGarment.selectGarmentOrColor': 'Select a Garment or Color',
  'matchGarment.selectGarmentOrColorDesc': 'Upload a photo, pick from your wardrobe, or choose a color to find matching pieces',
  'matchGarment.analyzingColors': 'Analyzing colors...',
  'matchGarment.noMatchesFound': 'No Matches Found',
  'matchGarment.addItemsToWardrobe': 'Add items to your wardrobe to see matches',
  'matchGarment.yourItem': 'Your',
  'matchGarment.change': 'Change',
  'matchGarment.bestMatching': 'Best Matching',
  'matchGarment.sortedByHarmony': 'Sorted by Harmony + Skin Tone',
  'matchGarment.showMoreMatches': 'Show',
  'matchGarment.shirtsTops': 'Shirts / Tops',
  'matchGarment.pantsBottoms': 'Pants / Bottoms',
  'matchGarment.colorPicker': 'Color Picker',
  'matchGarment.myWardrobe': 'My Wardrobe',
  'matchGarment.camera': 'Camera',
  'matchGarment.yourItems': 'Your',
  'matchGarment.uploadNew': 'Upload New',
  'matchGarment.noItemsYet': 'No',
  'matchGarment.addItemsToMatch': 'Add items to your wardrobe to quickly match them',
  'matchGarment.uploadFirstItem': 'Upload First Item',
  'matchGarment.scanWithCamera': 'Scan Garment with Camera',
  'matchGarment.takePhotoDesc': 'Take a photo of your',
  'matchGarment.openCamera': 'Open Camera',
  'matchGarment.capturedColor': 'Captured Color',
  'matchGarment.retake': 'Retake',
  'matchGarment.saveToWardrobe': 'Save to Wardrobe',
  'matchGarment.useForMatching': 'Use for Matching',
  'matchGarment.processing': 'Processing...',
  'matchGarment.shirt': 'Shirt',
  'matchGarment.pant': 'Pant',
  'matchGarment.toYourWardrobe': 'to your wardrobe to see matches',
  'matchGarment.inWardrobe': 'in wardrobe yet',
  'matchGarment.toExtractColor': 'to extract its color instantly',
  'matchGarment.yet': 'Yet',
  // Wardrobe
  'wardrobe.title': 'My Wardrobe',
  'wardrobe.subtitle': 'Manage your digital closet',
  'wardrobe.addItem': 'Add Item',
  'wardrobe.uploadPhoto': 'Upload Photo',
  'wardrobe.tops': 'Tops',
  'wardrobe.bottoms': 'Bottoms',
  'wardrobe.layers': 'Layers',
  'wardrobe.footwear': 'Footwear',
  'wardrobe.emptyState': 'Your wardrobe is empty. Add your first item!',
  'wardrobe.loadSamples': 'Load Sample Wardrobe',
  'wardrobe.itemUploaded': 'Item added to wardrobe',
  'wardrobe.itemDeleted': 'Item removed from wardrobe',
  'wardrobe.itemAdded': 'Item added to wardrobe',
  'wardrobe.itemUpdated': 'Item updated',
  'wardrobe.cameraError': 'Failed to capture garment color',
  'wardrobe.saveError': 'Failed to save to wardrobe',
  'wardrobe.category': 'Category',
  'wardrobe.color': 'Color',
  'wardrobe.tags': 'Tags',
  'wardrobe.favorite': 'Favorite',
  // Occasion Outfits
  'occasion.title': 'Occasion Outfits',
  'occasion.subtitle': 'Generate perfect outfits for any event',
  'occasion.selectOccasion': 'Select Occasion',
  'occasion.generateOutfits': 'Generate Best Outfits',
  'occasion.bestOutfits': 'Top Recommendations',
  'occasion.explanation': 'Why this works',
  'occasion.storeSuggestions': 'Suggested Additions',
  'occasion.glowColors': 'Your Glow Colors',
  'occasion.requiredItems': 'Required Items',
  // Onboarding
  'onboarding.welcome': 'Welcome to DeepColor',
  'onboarding.choosePath': 'Choose how to get started',
  'onboarding.demoMale': 'Try as Aarav (Male Demo)',
  'onboarding.demoFemale': 'Try as Ananya (Female Demo)',
  'onboarding.createProfile': 'Create Your Profile',
  'onboarding.verifyPhone': 'Verify Phone Number',
  'onboarding.complete': 'You\'re All Set!',
  'onboarding.name': 'Full Name',
  'onboarding.email': 'Email Address',
  'onboarding.phone': 'Mobile Number',
  'onboarding.gender': 'Gender / Style Preference',
  'onboarding.consent': 'I agree to the Terms of Service and Privacy Policy',
  'onboarding.sendOTP': 'Send OTP',
  'onboarding.verifyOTP': 'Verify OTP',
  'onboarding.resendOTP': 'Resend OTP',
  'onboarding.otpSent': 'OTP sent to',
  'onboarding.enterOTP': 'Enter 6-digit OTP',
  'onboarding.welcomeTitle': 'Welcome to DeepColor',
  'onboarding.welcomeSubtitle': 'Your AI Fashion Stylist & Wardrobe Color-Matching',
  'onboarding.welcomeDescription': 'Discover colors that make you glow. Build your digital wardrobe. Get outfit recommendations for every occasion.',
  'onboarding.privacyNote': '100% Private • Local Processing • No Server',
  'onboarding.getStarted': 'Get Started',
  'onboarding.choosePathTitle': 'How would you like to start?',
  'onboarding.choosePathSubtitle': 'Try a demo or create your profile',
  'onboarding.exploreDemoMale': 'Explore Demo — Male',
  'onboarding.exploreDemoMaleDesc': 'Aarav\'s profile: Honey depth, Warm undertone',
  'onboarding.exploreDemoFemale': 'Explore Demo — Female',
  'onboarding.exploreDemoFemaleDesc': 'Ananya\'s profile: Caramel depth, Olive undertone',
  'onboarding.createProfileBtn': 'Create Your Profile',
  'onboarding.createProfileDesc': 'Save your analyses, wardrobe & preferences',
  'onboarding.back': 'Back',
  'onboarding.createProfileTitle': 'Create Your Profile',
  'onboarding.createProfileSubtitle': 'Your data stays on your device. No server, no tracking.',
  'onboarding.nameLabel': 'Full Name',
  'onboarding.namePlaceholder': 'Enter your name',
  'onboarding.emailLabel': 'Email',
  'onboarding.emailPlaceholder': 'you@example.com',
  'onboarding.phoneLabel': 'Mobile (Optional)',
  'onboarding.phonePlaceholder': 'XXXXXXXXXX',
  'onboarding.phoneHint': 'We\'ll send a 6-digit OTP to verify. No password needed.',
  'onboarding.genderLabel': 'Gender / Style',
  'onboarding.genderMale': 'Male',
  'onboarding.genderFemale': 'Female',
  'onboarding.genderUnisex': 'Unisex / All',
  'onboarding.consentLabel': 'I agree to the Privacy Note. My photos and data stay on my device.',
  'onboarding.privacyLink': 'Privacy Note',
  'onboarding.continue': 'Continue',
  'onboarding.verifyPhoneTitle': 'Verify Your Phone',
  'onboarding.verifyPhoneSubtitle': 'We sent a 6-digit code to',
  'onboarding.otpSentTo': 'OTP sent to',
  'onboarding.otpDigitsLabel': 'Digit',
  'onboarding.resendIn': 'Resend in',
  'onboarding.resendCode': 'Resend code',
  'onboarding.verifyAndContinue': 'Verify & Continue',
  'onboarding.changeNumber': 'Change number or go back',
  'onboarding.demoModeOTP': 'Demo mode: Check the toast for the OTP code',
  'onboarding.completeTitle': 'You\'re All Set!',
  'onboarding.completeSubtitle': 'Welcome to DeepColor. Let\'s find your colors.',
  'onboarding.enterDeepColor': 'Enter DeepColor',
  // Profile
  'profile.title': 'Profile',
  'profile.switchProfile': 'Switch Profile',
  'profile.addProfile': 'Add Profile',
  'profile.editProfile': 'Edit Profile',
  'profile.deleteProfile': 'Delete Profile',
  'profile.preferences': 'Preferences',
  'profile.theme': 'Theme',
  'profile.language': 'Language',
  'profile.reduceMotion': 'Reduce Motion',
  'profile.autoSave': 'Auto-save Analyses',
  'profile.cameraEnabled': 'Enable Camera',
  'profile.exportData': 'Export My Data',
  'profile.deleteData': 'Delete All Data',
  'profile.demoReset': 'Reset Demo',
  'profile.demoBadge': 'Demo',
  'profile.editProfileMenu': 'Edit Profile',
  'profile.resetDemoMenu': 'Reset Demo',
  'profile.exportDataMenu': 'Export My Data',
  'profile.exporting': 'Exporting...',
  'profile.deleteAllData': 'Delete All My Data',
  'profile.switchAccount': 'Switch Account',
  'profile.noProfiles': 'No profiles yet',
  'profile.addProfileMenu': 'Add Profile / Sign In',
  'profile.signOut': 'Sign Out',
  'profile.editProfileTitle': 'Edit Profile',
  'profile.nameLabel': 'Name',
  'profile.genderLabel': 'Gender / Style',
  'profile.genderMale': 'Male',
  'profile.genderFemale': 'Female',
  'profile.genderAll': 'All',
  'profile.cancel': 'Cancel',
  'profile.save': 'Save',
  'profile.deleteConfirmTitle': 'Delete Profile?',
  'profile.deleteConfirmMessage': 'This will permanently delete the profile and all its data (analyses, wardrobe, preferences). This cannot be undone.',
  'profile.deletePermanently': 'Delete Permanently',
  // Settings
  'settings.title': 'Settings',
  'settings.general': 'General',
  'settings.appearance': 'Appearance',
  'settings.data': 'Data & Privacy',
  'settings.about': 'About',
  'settings.version': 'Version',
  // Telemetry
  'telemetry.localOnly': '100% Local Processing',
  'telemetry.privacy': 'Your photos never leave your device',
  'telemetry.modelCached': 'Model Cached',
  'telemetry.inferenceTime': 'Inference Time',
  'telemetry.private': '100% Private',
  'telemetry.modelReady': 'Model Ready',
  'telemetry.loading': 'Loading...',
  'telemetry.cached': 'Cached',
  'telemetry.modelLoadTime': 'Model Load Time',
  'telemetry.lastInference': 'Last Inference',
  'telemetry.computeBackend': 'Compute Backend',
  'telemetry.modelCachedLabel': 'Model Cached',
  'telemetry.privacyLabel': 'Privacy',
  'telemetry.localOnlyLabel': 'Local Only',
  'telemetry.networkLabel': 'Network',
  'telemetry.networkLatency': '0ms Latency',
  // Skin tones
  'skinDepth.ivory': 'Ivory',
  'skinDepth.sand': 'Sand',
  'skinDepth.honey': 'Honey',
  'skinDepth.caramel': 'Caramel',
  'skinDepth.espresso': 'Espresso',
  // Undertones
  'undertone.cool': 'Cool',
  'undertone.warm': 'Warm',
  'undertone.neutral': 'Neutral',
  'undertone.olive': 'Olive',
  // Contrast
  'contrast.low': 'Low',
  'contrast.medium': 'Medium',
  'contrast.high': 'High',
  // Categories
  'category.top': 'Tops',
  'category.bottom': 'Bottoms',
  'category.layer': 'Layers',
  'category.footwear': 'Footwear',
  // Occasions
  'occasion.college-fit': 'College Fit',
  'occasion.placement-interview': 'Placement / Interview',
  'occasion.date-night': 'Date Night',
  'occasion.shaadi-festive': 'Shaadi / Festive',
  'occasion.party-night-out': 'Party / Night Out',
  'occasion.navratri': 'Navratri (9 Nights)',
  'occasion.diwali': 'Diwali',
  'occasion.holi': 'Holi',
  'occasion.eid': 'Eid',
  'occasion.karwa-chauth': 'Karwa Chauth',
  'occasion.pongal': 'Pongal',
  'occasion.onam': 'Onam',
  // Gender
  'gender.male': 'Male',
  'gender.female': 'Female',
  'gender.unisex': 'Unisex',
  // Errors
  'error.cameraPermission': 'Camera permission denied. Please enable in settings.',
  'error.imageUpload': 'Failed to upload image. Please try again.',
  'error.analysisFailed': 'Analysis failed. Please try with a clearer photo.',
  'error.noFaceDetected': 'No face detected. Please center your face in the frame.',
  'error.blurryImage': 'Image is too blurry. Hold steady and tap to focus.',
  'error.overexposed': 'Image is over/under exposed. Face the light source.',
  'error.insufficientSkinPixels': 'Insufficient skin detected. Move closer to camera.',
  'error.invalidPhone': 'Please enter a valid 10-digit mobile number.',
  'error.otpExpired': 'OTP expired. Please request a new one.',
  'error.otpInvalid': 'Invalid OTP. Please try again.',
  'error.otpMaxAttempts': 'Too many attempts. Try again later.',
  'error.storageUnavailable': 'Storage unavailable. Some features may not work.',
  'error.networkError': 'Network error. Please check your connection.',
  // Success
  'success.analysisComplete': 'Skin tone analysis complete!',
  'success.itemSaved': 'Item saved to wardrobe',
  'success.itemDeleted': 'Item removed from wardrobe',
  'success.profileCreated': 'Profile created successfully',
  'success.profileUpdated': 'Profile updated successfully',
  'success.dataExported': 'Data exported successfully',
  'success.otpSent': 'OTP sent successfully',
  'success.otpVerified': 'Phone verified successfully',
  // Chat
  'chat.title': 'Ask Stylist AI',
  'chat.open': 'Ask Stylist AI',
  'chat.close': 'Close chat',
  'chat.placeholder': 'Ask about colors, outfits, occasions...',
  'chat.suggestions': 'Quick questions:',
  'chat.disclaimer': 'AI responses are deterministic suggestions based on your profile. No external API calls.',
  'chat.noAnalysis': 'Run skin analysis for personalized advice',
};

// ---- Hindi Translations ----
export const translationsHi: Translations = {
  // Common
  'app.name': 'डीपकलर',
  'app.tagline': 'AI फैशन स्टाइलिस्ट और वार्डरोब कलर-मैचिंग',
  'common.save': 'सेव करें',
  'common.cancel': 'रद्द करें',
  'common.delete': 'हटाएं',
  'common.edit': 'संपादित करें',
  'common.close': 'बंद करें',
  'common.loading': 'लोड हो रहा है...',
  'common.error': 'त्रुटि',
  'common.retry': 'पुनः प्रयास करें',
  'common.next': 'अगला',
  'common.previous': 'पिछला',
  'common.done': 'पूर्ण',
  'common.skip': 'छोड़ें',
  'common.continue': 'जारी रखें',
  'common.back': 'वापस',
  'common.confirm': 'पुष्टि करें',
  'common.yes': 'हाँ',
  'common.no': 'नहीं',
  'common.ok': 'ठीक है',
  // Navigation
  'nav.skinAnalysis': 'स्किन टोन विश्लेषण',
  'nav.matchGarment': 'वस्त्र मिलान',
  'nav.myWardrobe': 'मेरा वार्डरोब',
  'nav.occasionOutfits': 'अवसर अनुसार आउटफिट',
  'nav.history': 'इतिहास',
  'nav.settings': 'सेटिंग्स',
  'nav.profile': 'प्रोफाइल',
  // Skin Analysis
  'skinAnalysis.title': 'स्किन टोन विश्लेषण',
  'skinAnalysis.subtitle': 'AI-संचालित विश्लेषण के साथ अपना सही रंग पैलेट खोजें',
  'skinAnalysis.uploadImage': 'फोटो अपलोड करें',
  'skinAnalysis.takePhoto': 'फोटो खींचें',
  'skinAnalysis.trySample': 'नमूना आज़माएं',
  'skinAnalysis.analyzing': 'विश्लेषण हो रहा है...',
  'skinAnalysis.detectingFace': 'चेहरा पहचाना जा रहा है...',
  'skinAnalysis.preprocessing': 'छवि संसाधित हो रही है...',
  'skinAnalysis.generatingPalette': 'पैलेट बनाया जा रहा है...',
  'skinAnalysis.complete': 'विश्लेषण पूर्ण!',
  'skinAnalysis.loadingModel': 'मॉडल लोड हो रहा है',
  'skinAnalysis.completeStage': 'पूर्ण',
  'skinAnalysis.resultsTitle': 'आपकी रंग प्रोफाइल',
  'skinAnalysis.glowColors': 'वो रंग जो आप पर खिलें',
  'skinAnalysis.avoidColors': 'वो रंग जो आपको धुला हुआ दिखाएँ',
  'skinAnalysis.skinDepth': 'स्किन डेप्थ',
  'skinAnalysis.undertone': 'अंडरटोन',
  'skinAnalysis.contrast': 'कंट्रास्ट लेवल',
  'skinAnalysis.confidence': 'आत्मविश्वास',
  'skinAnalysis.export': 'परिणाम निर्यात करें',
  'skinAnalysis.share': 'शेयर करें',
  'skinAnalysis.newAnalysis': 'नया विश्लेषण',
  // Match Garment
  'matchGarment.title': 'एक वस्त्र मिलाएं',
  'matchGarment.subtitle': 'अपनी शर्ट के लिए परफेक्ट पैंट खोजें (या इसके विपरीत)',
  'matchGarment.selectShirt': 'शर्ट चुनें',
  'matchGarment.selectPant': 'पैंट चुनें',
  'matchGarment.uploadShirt': 'शर्ट की फोटो अपलोड करें',
  'matchGarment.uploadPant': 'पैंट की फोटो अपलोड करें',
  'matchGarment.pickColor': 'रंग चुनें',
  'matchGarment.bestMatches': 'सर्वश्रेष्ठ मिलान',
  'matchGarment.harmonyScore': 'हार्मनी स्कोर',
  'matchGarment.outfitPreview': 'आउटफिट प्रीव्यू',
  'matchGarment.swapItems': 'बदलें',
  'matchGarment.uploadZoneProcessing': 'प्रसंस्करण हो रहा है...',
  'matchGarment.uploadZoneTitle': 'अपलोड करें',
  'matchGarment.uploadZoneDescription': 'ड्रैग और ड्रॉप करें या इमेज चुनने के लिए क्लिक करें',
  'matchGarment.uploadZoneExtract': 'हम स्वचालित रूप से प्रमुख रंग निकालेंगे',
  'matchGarment.pickColorLabel': 'रंग चुनें',
  'matchGarment.wardrobeLabel': 'या अपने वार्डरोब से चुनें',
  'matchGarment.noItemsInWardrobe': 'कोई',
  'matchGarment.addToWardrobe': 'वार्डरोब में जोड़ें',
  'matchGarment.selectGarmentOrColor': 'एक वस्त्र या रंग चुनें',
  'matchGarment.selectGarmentOrColorDesc': 'एक फोटो अपलोड करें, अपने वार्डरोब से चुनें, या मिलान करने के लिए एक रंग चुनें',
  'matchGarment.analyzingColors': 'रंगों का विश्लेषण हो रहा है...',
  'matchGarment.noMatchesFound': 'कोई मिलान नहीं मिला',
  'matchGarment.addItemsToWardrobe': 'मिलान देखने के लिए अपने वार्डरोब में आइटम जोड़ें',
  'matchGarment.yourItem': 'आपका',
  'matchGarment.change': 'बदलें',
  'matchGarment.bestMatching': 'सर्वश्रेष्ठ मिलान',
  'matchGarment.sortedByHarmony': 'हार्मनी + स्किन टोन द्वारा क्रमबद्ध',
  'matchGarment.showMoreMatches': 'दिखाएं',
  'matchGarment.shirtsTops': 'शर्ट्स / टॉप्स',
  'matchGarment.pantsBottoms': 'पैंट्स / बॉटम्स',
  'matchGarment.colorPicker': 'कलर पिकर',
  'matchGarment.myWardrobe': 'मेरा वार्डरोब',
  'matchGarment.camera': 'कैमरा',
  'matchGarment.yourItems': 'आपके',
  'matchGarment.uploadNew': 'नया अपलोड करें',
  'matchGarment.noItemsYet': 'कोई',
  'matchGarment.addItemsToMatch': 'जल्दी मिलान के लिए अपने वार्डरोब में आइटम जोड़ें',
  'matchGarment.uploadFirstItem': 'पहला आइटम अपलोड करें',
  'matchGarment.scanWithCamera': 'कैमरे से वस्त्र स्कैन करें',
  'matchGarment.takePhotoDesc': 'अपने',
  'matchGarment.openCamera': 'कैमरा खोलें',
  'matchGarment.capturedColor': 'कैप्चर किया गया रंग',
  'matchGarment.retake': 'दोबारा लें',
  'matchGarment.saveToWardrobe': 'वार्डरोब में सेव करें',
  'matchGarment.useForMatching': 'मिलान के लिए उपयोग करें',
  'matchGarment.processing': 'प्रसंस्करण हो रहा है...',
  'matchGarment.shirt': 'शर्ट',
  'matchGarment.pant': 'पैंट',
  'matchGarment.toYourWardrobe': 'अपने वार्डरोब में जोड़कर मिलान देखें',
  'matchGarment.inWardrobe': 'वार्डरोब में अभी तक',
  'matchGarment.toExtractColor': 'तुरंत उसका रंग निकालने के लिए',
  'matchGarment.yet': 'अभी तक',
  // Wardrobe
  'wardrobe.title': 'मेरा वार्डरोब',
  'wardrobe.subtitle': 'अपना डिजिटल क्लोजेट प्रबंधित करें',
  'wardrobe.addItem': 'आइटम जोड़ें',
  'wardrobe.uploadPhoto': 'फोटो अपलोड करें',
  'wardrobe.tops': 'टॉप्स',
  'wardrobe.bottoms': 'बॉटम्स',
  'wardrobe.layers': 'लेयर्स',
  'wardrobe.footwear': 'फुटवियर',
  'wardrobe.emptyState': 'आपका वार्डरोब खाली है। पहला आइटम जोड़ें!',
  'wardrobe.loadSamples': 'नमूना वार्डरोब लोड करें',
  'wardrobe.itemUploaded': 'आइटम वार्डरोब में जोड़ा गया',
  'wardrobe.itemDeleted': 'आइटम वार्डरोब से हटाया गया',
  'wardrobe.itemAdded': 'आइटम वार्डरोब में जोड़ा गया',
  'wardrobe.itemUpdated': 'आइटम अपडेट किया गया',
  'wardrobe.cameraError': 'कैप्चर करने में विफल',
  'wardrobe.saveError': 'वार्डरोब में सेव करने में विफल',
  'wardrobe.category': 'श्रेणी',
  'wardrobe.color': 'रंग',
  'wardrobe.tags': 'टैग्स',
  'wardrobe.favorite': 'पसंदीदा',
  // Occasion Outfits
  'occasion.title': 'अवसर अनुसार आउटफिट',
  'occasion.subtitle': 'किसी भी इवेंट के लिए परफेक्ट आउटफिट जेनरेट करें',
  'occasion.selectOccasion': 'अवसर चुनें',
  'occasion.generateOutfits': 'सर्वश्रेष्ठ आउटफिट बनाएं',
  'occasion.bestOutfits': 'शीर्ष सिफारिशें',
  'occasion.explanation': 'यह क्यों काम करता है',
  'occasion.storeSuggestions': 'सुझाए गए अतिरिक्त',
  'occasion.glowColors': 'आपके ग्लो रंग',
  'occasion.requiredItems': 'आवश्यक आइटम',
  // Onboarding
  'onboarding.welcome': 'डीपकलर में आपका स्वागत है',
  'onboarding.choosePath': 'शुरू करने का तरीका चुनें',
  'onboarding.demoMale': 'आरव के रूप में आज़माएं (पुरुष डेमो)',
  'onboarding.demoFemale': 'अनन्या के रूप में आज़माएं (महिला डेमो)',
  'onboarding.createProfile': 'अपनी प्रोफाइल बनाएं',
  'onboarding.verifyPhone': 'फोन नंबर सत्यापित करें',
  'onboarding.complete': 'आप तैयार हैं!',
  'onboarding.name': 'पूरा नाम',
  'onboarding.email': 'ईमेल पता',
  'onboarding.phone': 'मोबाइल नंबर',
  'onboarding.gender': 'लिंग / शैली प्राथमिकता',
  'onboarding.consent': 'मैं सेवा की शर्तों और गोपनीयता नीति से सहमत हूँ',
  'onboarding.sendOTP': 'OTP भेजें',
  'onboarding.verifyOTP': 'OTP सत्यापित करें',
  'onboarding.resendOTP': 'OTP पुनः भेजें',
  'onboarding.otpSent': 'OTP भेजा गया',
  'onboarding.enterOTP': '6-अंकीय OTP दर्ज करें',
  'onboarding.welcomeTitle': 'डीपकलर में आपका स्वागत है',
  'onboarding.welcomeSubtitle': 'आपका AI फैशन स्टाइलिस्ट और वार्डरोब कलर-मैचिंग',
  'onboarding.welcomeDescription': 'वो रंग खोजें जो आप पर खिलें। अपना डिजिटल वार्डरोब बनाएं। हर अवसर के लिए आउटफिट सिफारिशें पाएं।',
  'onboarding.privacyNote': '100% निजी • स्थानीय प्रसंस्करण • कोई सर्वर नहीं',
  'onboarding.getStarted': 'शुरू करें',
  'onboarding.choosePathTitle': 'आप कैसे शुरू करना चाहेंगे?',
  'onboarding.choosePathSubtitle': 'एक डेमो आज़माएं या अपनी प्रोफाइल बनाएं',
  'onboarding.exploreDemoMale': 'डेमो देखें — पुरुष',
  'onboarding.exploreDemoMaleDesc': 'आरव की प्रोफाइल: हनी डेप्थ, वार्म अंडरटोन',
  'onboarding.exploreDemoFemale': 'डेमो देखें — महिला',
  'onboarding.exploreDemoFemaleDesc': 'अनन्या की प्रोफाइल: कारमेल डेप्थ, ऑलिव अंडरटोन',
  'onboarding.createProfileBtn': 'अपनी प्रोफाइल बनाएं',
  'onboarding.createProfileDesc': 'अपने विश्लेषण, वार्डरोब और प्राथमिकताएं सेव करें',
  'onboarding.back': 'वापस',
  'onboarding.createProfileTitle': 'अपनी प्रोफाइल बनाएं',
  'onboarding.createProfileSubtitle': 'आपका डेटा आपके डिवाइस पर रहता है। कोई सर्वर नहीं, कोई ट्रैकिंग नहीं।',
  'onboarding.nameLabel': 'पूरा नाम',
  'onboarding.namePlaceholder': 'अपना नाम दर्ज करें',
  'onboarding.emailLabel': 'ईमेल',
  'onboarding.emailPlaceholder': 'you@example.com',
  'onboarding.phoneLabel': 'मोबाइल (वैकल्पिक)',
  'onboarding.phonePlaceholder': 'XXXXXXXXXX',
  'onboarding.phoneHint': 'हम सत्यापन के लिए 6-अंकीय OTP भेजेंगे। पासवर्ड की आवश्यकता नहीं।',
  'onboarding.genderLabel': 'लिंग / शैली',
  'onboarding.genderMale': 'पुरुष',
  'onboarding.genderFemale': 'महिला',
  'onboarding.genderUnisex': 'यूनिसेक्स / सभी',
  'onboarding.consentLabel': 'मैं गोपनीयता नोट से सहमत हूँ। मेरी तस्वीरें और डेटा मेरे डिवाइस पर रहते हैं।',
  'onboarding.privacyLink': 'गोपनीयता नोट',
  'onboarding.continue': 'जारी रखें',
  'onboarding.verifyPhoneTitle': 'अपना फोन सत्यापित करें',
  'onboarding.verifyPhoneSubtitle': 'हमने 6-अंकीय कोड भेजा है',
  'onboarding.otpSentTo': 'OTP भेजा गया',
  'onboarding.otpDigitsLabel': 'अंक',
  'onboarding.resendIn': 'पुनः भेजें',
  'onboarding.resendCode': 'कोड पुनः भेजें',
  'onboarding.verifyAndContinue': 'सत्यापित करें और जारी रखें',
  'onboarding.changeNumber': 'नंबर बदलें या वापस जाएं',
  'onboarding.demoModeOTP': 'डेमो मोड: OTP कोड के लिए टोस्ट देखें',
  'onboarding.completeTitle': 'आप तैयार हैं!',
  'onboarding.completeSubtitle': 'डीपकलर में आपका स्वागत है। चलिए आपके रंग ढूंढते हैं।',
  'onboarding.enterDeepColor': 'डीपकलर में प्रवेश करें',
  // Profile
  'profile.title': 'प्रोफाइल',
  'profile.switchProfile': 'प्रोफाइल बदलें',
  'profile.addProfile': 'प्रोफाइल जोड़ें',
  'profile.editProfile': 'प्रोफाइल संपादित करें',
  'profile.deleteProfile': 'प्रोफाइल हटाएं',
  'profile.preferences': 'प्राथमिकताएं',
  'profile.theme': 'थीम',
  'profile.language': 'भाषा',
  'profile.reduceMotion': 'मोशन कम करें',
  'profile.autoSave': 'विश्लेषण ऑटो-सेव करें',
  'profile.cameraEnabled': 'कैमरा सक्षम करें',
  'profile.exportData': 'मेरा डेटा निर्यात करें',
  'profile.deleteData': 'सारा डेटा हटाएं',
  'profile.demoReset': 'डेमो रीसेट करें',
  'profile.demoBadge': 'डेमो',
  'profile.editProfileMenu': 'प्रोफाइल संपादित करें',
  'profile.resetDemoMenu': 'डेमो रीसेट करें',
  'profile.exportDataMenu': 'मेरा डेटा निर्यात करें',
  'profile.exporting': 'निर्यात हो रहा है...',
  'profile.deleteAllData': 'मेरा सारा डेटा हटाएं',
  'profile.switchAccount': 'खाता बदलें',
  'profile.noProfiles': 'अभी तक कोई प्रोफाइल नहीं',
  'profile.addProfileMenu': 'प्रोफाइल जोड़ें / साइन इन करें',
  'profile.signOut': 'साइन आउट',
  'profile.editProfileTitle': 'प्रोफाइल संपादित करें',
  'profile.nameLabel': 'नाम',
  'profile.genderLabel': 'लिंग / शैली',
  'profile.genderMale': 'पुरुष',
  'profile.genderFemale': 'महिला',
  'profile.genderAll': 'सभी',
  'profile.cancel': 'रद्द करें',
  'profile.save': 'सेव करें',
  'profile.deleteConfirmTitle': 'प्रोफाइल हटाएं?',
  'profile.deleteConfirmMessage': 'यह प्रोफाइल और उसका सारा डेटा (विश्लेषण, वार्डरोब, प्राथमिकताएं) स्थायी रूप से हटा देगा। यह पूर्ववत नहीं किया जा सकता।',
  'profile.deletePermanently': 'स्थायी रूप से हटाएं',
  // Settings
  'settings.title': 'सेटिंग्स',
  'settings.general': 'सामान्य',
  'settings.appearance': 'दिखावट',
  'settings.data': 'डेटा और गोपनीयता',
  'settings.about': 'के बारे में',
  'settings.version': 'संस्करण',
  // Telemetry
  'telemetry.localOnly': '100% स्थानीय प्रसंस्करण',
  'telemetry.privacy': 'आपकी तस्वीरें कभी आपके डिवाइस से बाहर नहीं जातीं',
  'telemetry.modelCached': 'मॉडल कैश्ड',
  'telemetry.inferenceTime': 'इन्फेरेंस समय',
  'telemetry.private': '100% निजी',
  'telemetry.modelReady': 'मॉडल तैयार',
  'telemetry.loading': 'लोड हो रहा है...',
  'telemetry.cached': 'कैश्ड',
  'telemetry.modelLoadTime': 'मॉडल लोड समय',
  'telemetry.lastInference': 'अंतिम इन्फेरेंस',
  'telemetry.computeBackend': 'कंप्यूट बैकएंड',
  'telemetry.modelCachedLabel': 'मॉडल कैश्ड',
  'telemetry.privacyLabel': 'गोपनीयता',
  'telemetry.localOnlyLabel': 'केवल स्थानीय',
  'telemetry.networkLabel': 'नेटवर्क',
  'telemetry.networkLatency': '0ms लेटेंसी',
  // Skin tones
  'skinDepth.ivory': 'आइवरी',
  'skinDepth.sand': 'सैंड',
  'skinDepth.honey': 'हनी',
  'skinDepth.caramel': 'कारमेल',
  'skinDepth.espresso': 'एस्प्रेसो',
  // Undertones
  'undertone.cool': 'कूल',
  'undertone.warm': 'वार्म',
  'undertone.neutral': 'न्यूट्रल',
  'undertone.olive': 'ऑलिव',
  // Contrast
  'contrast.low': 'कम',
  'contrast.medium': 'मध्यम',
  'contrast.high': 'उच्च',
  // Categories
  'category.top': 'टॉप्स',
  'category.bottom': 'बॉटम्स',
  'category.layer': 'लेयर्स',
  'category.footwear': 'फुटवियर',
  // Occasions
  'occasion.college-fit': 'कॉलेज फिट',
  'occasion.placement-interview': 'प्लेसमेंट / इंटरव्यू',
  'occasion.date-night': 'डेट नाइट',
  'occasion.shaadi-festive': 'शादी / त्योहार',
  'occasion.party-night-out': 'पार्टी / नाइट आउट',
  'occasion.navratri': 'नवरात्रि (9 रातें)',
  'occasion.diwali': 'दिवाली',
  'occasion.holi': 'होली',
  'occasion.eid': 'ईद',
  'occasion.karwa-chauth': 'करवा चौथ',
  'occasion.pongal': 'पोंगल',
  'occasion.onam': 'ओणम',
  // Gender
  'gender.male': 'पुरुष',
  'gender.female': 'महिला',
  'gender.unisex': 'यूनिसेक्स',
  // Errors
  'error.cameraPermission': 'कैमरा अनुमति अस्वीकृत। कृपया सेटिंग्स में सक्षम करें।',
  'error.imageUpload': 'छवि अपलोड करने में विफल। कृपया पुनः प्रयास करें।',
  'error.analysisFailed': 'विश्लेषण विफल। कृपया स्पष्ट फोटो के साथ पुनः प्रयास करें।',
  'error.noFaceDetected': 'कोई चेहरा नहीं मिला। कृपया अपना चेहरा फ्रेम में केंद्रित करें।',
  'error.blurryImage': 'छवि धुंधली है। स्थिर रहें और फोकस करने के लिए टैप करें।',
  'error.overexposed': 'छवि ओवर/अंडर एक्सपोज्ड है। प्रकाश स्रोत की ओर मुंह करें।',
  'error.insufficientSkinPixels': 'अपर्याप्त त्वचा का पता चला। कैमरे के करीब जाएं।',
  'error.invalidPhone': 'कृपया वैध 10-अंकीय मोबाइल नंबर दर्ज करें।',
  'error.otpExpired': 'OTP समाप्त हो गया। कृपया नया अनुरोध करें।',
  'error.otpInvalid': 'अमान्य OTP। कृपया पुनः प्रयास करें।',
  'error.otpMaxAttempts': 'बहुत प्रयास। बाद में पुनः प्रयास करें।',
  'error.storageUnavailable': 'स्टोरेज अनुपलब्ध। कुछ सुविधाएं काम नहीं कर सकतीं।',
  'error.networkError': 'नेटवर्क त्रुटि। कृपया अपना कनेक्शन जांचें।',
  // Success
  'success.analysisComplete': 'स्किन टोन विश्लेषण पूर्ण!',
  'success.itemSaved': 'आइटम वार्डरोब में सेव किया गया',
  'success.itemDeleted': 'आइटम वार्डरोब से हटाया गया',
  'success.profileCreated': 'प्रोफाइल सफलतापूर्वक बनाई गई',
  'success.profileUpdated': 'प्रोफाइल सफलतापूर्वक अपडेट की गई',
  'success.dataExported': 'डेटा सफलतापूर्वक निर्यात किया गया',
  'success.otpSent': 'OTP सफलतापूर्वक भेजा गया',
  'success.otpVerified': 'फोन सफलतापूर्वक सत्यापित',
  // Chat
  'chat.title': 'स्टाइलिस्ट AI से पूछें',
  'chat.open': 'स्टाइलिस्ट AI से पूछें',
  'chat.close': 'चैट बंद करें',
  'chat.placeholder': 'रंगों, आउटफिट, अवसरों के बारे में पूछें...',
  'chat.suggestions': 'त्वरित प्रश्न:',
  'chat.disclaimer': 'AI प्रतिक्रियाएं आपकी प्रोफाइल के आधार पर निर्धारित सुझाव हैं। कोई बाहरी API कॉल नहीं।',
  'chat.noAnalysis': 'व्यक्तिगत सलाह के लिए स्किन विश्लेषण चलाएं',
};

// ---- Hinglish Translations ----
export const translationsHinglish: Translations = {
  // Common
  'app.name': 'DeepColor',
  'app.tagline': 'AI Fashion Stylist aur Wardrobe Color-Matching',
  'common.save': 'Save karein',
  'common.cancel': 'Cancel karein',
  'common.delete': 'Delete karein',
  'common.edit': 'Edit karein',
  'common.close': 'Close karein',
  'common.loading': 'Loading ho raha hai...',
  'common.error': 'Error',
  'common.retry': 'Retry karein',
  'common.next': 'Next',
  'common.previous': 'Previous',
  'common.done': 'Done',
  'common.skip': 'Skip karein',
  'common.continue': 'Continue karein',
  'common.back': 'Wapas jao',
  'common.confirm': 'Confirm karein',
  'common.yes': 'Haan',
  'common.no': 'Nahi',
  'common.ok': 'Theek hai',
  // Navigation
  'nav.skinAnalysis': 'Skin Tone Analysis',
  'nav.matchGarment': 'Garment Match',
  'nav.myWardrobe': 'Mera Wardrobe',
  'nav.occasionOutfits': 'Occasion ke Outfits',
  'nav.history': 'History',
  'nav.settings': 'Settings',
  'nav.profile': 'Profile',
  // Skin Analysis
  'skinAnalysis.title': 'Skin Tone Analysis',
  'skinAnalysis.subtitle': 'AI-powered analysis se apna perfect color palette dhundhein',
  'skinAnalysis.uploadImage': 'Photo upload karein',
  'skinAnalysis.takePhoto': 'Photo kheeinchein',
  'skinAnalysis.trySample': 'Sample try karein',
  'skinAnalysis.analyzing': 'Analyzing...',
  'skinAnalysis.detectingFace': 'Face detect ho raha hai...',
  'skinAnalysis.preprocessing': 'Image process ho rahi hai...',
  'skinAnalysis.generatingPalette': 'Palette ban raha hai...',
  'skinAnalysis.complete': 'Analysis complete!',
  'skinAnalysis.loadingModel': 'Model load ho raha hai',
  'skinAnalysis.completeStage': 'Complete',
  'skinAnalysis.resultsTitle': 'Aapki Color Profile',
  'skinAnalysis.glowColors': 'Wo colors jo aap par khilein',
  'skinAnalysis.avoidColors': 'Wo colors jo aapko dull dikhayein',
  'skinAnalysis.skinDepth': 'Skin Depth',
  'skinAnalysis.undertone': 'Undertone',
  'skinAnalysis.contrast': 'Contrast Level',
  'skinAnalysis.confidence': 'Confidence',
  'skinAnalysis.export': 'Results export karein',
  'skinAnalysis.share': 'Share karein',
  'skinAnalysis.newAnalysis': 'Naya analysis',
  // Match Garment
  'matchGarment.title': 'Ek Garment Match Karein',
  'matchGarment.subtitle': 'Apni shirt ke liye perfect pant dhundhein (ya vice versa)',
  'matchGarment.selectShirt': 'Shirt select karein',
  'matchGarment.selectPant': 'Pant select karein',
  'matchGarment.uploadShirt': 'Shirt ki photo upload karein',
  'matchGarment.uploadPant': 'Pant ki photo upload karein',
  'matchGarment.pickColor': 'Color choose karein',
  'matchGarment.bestMatches': 'Best matching items',
  'matchGarment.harmonyScore': 'Harmony Score',
  'matchGarment.outfitPreview': 'Outfit Preview',
  'matchGarment.swapItems': 'Swap karein',
  'matchGarment.uploadZoneProcessing': 'Processing ho raha hai...',
  'matchGarment.uploadZoneTitle': 'Upload karein',
  'matchGarment.uploadZoneDescription': 'Drag & drop karein ya image select karne ke liye click karein',
  'matchGarment.uploadZoneExtract': 'Hum automatically dominant color nikal lenge',
  'matchGarment.pickColorLabel': 'Color choose karein',
  'matchGarment.wardrobeLabel': 'Ya apne wardrobe se choose karein',
  'matchGarment.noItemsInWardrobe': 'Koi',
  'matchGarment.addToWardrobe': 'Wardrobe mein add karein',
  'matchGarment.selectGarmentOrColor': 'Garment ya color select karein',
  'matchGarment.selectGarmentOrColorDesc': 'Photo upload karein, wardrobe se choose karein, ya color choose karein matching ke liye',
  'matchGarment.analyzingColors': 'Colors analyze ho rahe hain...',
  'matchGarment.noMatchesFound': 'Koi match nahi mila',
  'matchGarment.addItemsToWardrobe': 'Matches dekhne ke liye wardrobe mein items add karein',
  'matchGarment.yourItem': 'Aapka',
  'matchGarment.change': 'Badlein',
  'matchGarment.bestMatching': 'Best matching',
  'matchGarment.sortedByHarmony': 'Harmony + Skin tone se sort kiya gaya',
  'matchGarment.showMoreMatches': 'Dikhao',
  'matchGarment.shirtsTops': 'Shirts / Tops',
  'matchGarment.pantsBottoms': 'Pants / Bottoms',
  'matchGarment.colorPicker': 'Color Picker',
  'matchGarment.myWardrobe': 'Mera Wardrobe',
  'matchGarment.camera': 'Camera',
  'matchGarment.yourItems': 'Aapke',
  'matchGarment.uploadNew': 'Naya upload karein',
  'matchGarment.noItemsYet': 'Koi',
  'matchGarment.addItemsToMatch': 'Quick match ke liye wardrobe mein items add karein',
  'matchGarment.uploadFirstItem': 'Pehla item upload karein',
  'matchGarment.scanWithCamera': 'Camera se garment scan karein',
  'matchGarment.takePhotoDesc': 'Apne',
  'matchGarment.openCamera': 'Camera kholein',
  'matchGarment.capturedColor': 'Captured color',
  'matchGarment.retake': 'Retake karein',
  'matchGarment.saveToWardrobe': 'Wardrobe mein save karein',
  'matchGarment.useForMatching': 'Matching ke liye use karein',
  'matchGarment.processing': 'Processing ho raha hai...',
  'matchGarment.shirt': 'Shirt',
  'matchGarment.pant': 'Pant',
  'matchGarment.toYourWardrobe': 'apne wardrobe mein add karke matches dekhein',
  'matchGarment.inWardrobe': 'wardrobe mein abhi tak',
  'matchGarment.toExtractColor': 'turant uska color nikalne ke liye',
  'matchGarment.yet': 'abhi tak',
  // Wardrobe
  'wardrobe.title': 'Mera Wardrobe',
  'wardrobe.subtitle': 'Apna digital closet manage karein',
  'wardrobe.addItem': 'Item add karein',
  'wardrobe.uploadPhoto': 'Photo upload karein',
  'wardrobe.tops': 'Tops',
  'wardrobe.bottoms': 'Bottoms',
  'wardrobe.layers': 'Layers',
  'wardrobe.footwear': 'Footwear',
  'wardrobe.emptyState': 'Aapka wardrobe khali hai. Pehla item add karein!',
  'wardrobe.loadSamples': 'Sample wardrobe load karein',
  'wardrobe.itemUploaded': 'Item wardrobe mein add ho gaya',
  'wardrobe.itemDeleted': 'Item wardrobe se delete ho gaya',
  'wardrobe.itemAdded': 'Item wardrobe mein add ho gaya',
  'wardrobe.itemUpdated': 'Item update ho gaya',
  'wardrobe.cameraError': 'Garment color capture failed',
  'wardrobe.saveError': 'Wardrobe mein save failed',
  'wardrobe.category': 'Category',
  'wardrobe.color': 'Color',
  'wardrobe.tags': 'Tags',
  'wardrobe.favorite': 'Favorite',
  // Occasion Outfits
  'occasion.title': 'Occasion Outfits',
  'occasion.subtitle': 'Kisi bhi event ke liye perfect outfits generate karein',
  'occasion.selectOccasion': 'Occasion select karein',
  'occasion.generateOutfits': 'Best outfits generate karein',
  'occasion.bestOutfits': 'Top recommendations',
  'occasion.explanation': 'Ye kyun kaam karta hai',
  'occasion.storeSuggestions': 'Suggested additions',
  'occasion.glowColors': 'Aapke glow colors',
  'occasion.requiredItems': 'Required items',
  // Onboarding
  'onboarding.welcome': 'DeepColor mein aapka swagat hai',
  'onboarding.choosePath': 'Shuru karne ka tareeka chunein',
  'onboarding.demoMale': 'Aarav (Male Demo) ke roop mein try karein',
  'onboarding.demoFemale': 'Ananya (Female Demo) ke roop mein try karein',
  'onboarding.createProfile': 'Apni profile banaein',
  'onboarding.verifyPhone': 'Phone number verify karein',
  'onboarding.complete': 'Aap taiyaar hain!',
  'onboarding.name': 'Pura naam',
  'onboarding.email': 'Email address',
  'onboarding.phone': 'Mobile number',
  'onboarding.gender': 'Gender / Style preference',
  'onboarding.consent': 'Main Terms of Service aur Privacy Policy se agree karta/karti hoon',
  'onboarding.sendOTP': 'OTP bhejein',
  'onboarding.verifyOTP': 'OTP verify karein',
  'onboarding.resendOTP': 'OTP resend karein',
  'onboarding.otpSent': 'OTP bheja gaya',
  'onboarding.enterOTP': '6-digit OTP enter karein',
  'onboarding.welcomeTitle': 'DeepColor mein aapka swagat hai',
  'onboarding.welcomeSubtitle': 'Aapka AI Fashion Stylist aur Wardrobe Color-Matching',
  'onboarding.welcomeDescription': 'Wo colors dhundhein jo aap par khilein. Apna digital wardrobe banaein. Har occasion ke liye outfit recommendations paayein.',
  'onboarding.privacyNote': '100% Private • Local Processing • No Server',
  'onboarding.getStarted': 'Shuru karein',
  'onboarding.choosePathTitle': 'Aap kaise shuru karna chahenge?',
  'onboarding.choosePathSubtitle': 'Demo try karein ya apni profile banaein',
  'onboarding.exploreDemoMale': 'Demo explore karein — Male',
  'onboarding.exploreDemoMaleDesc': 'Aarav ki profile: Honey depth, Warm undertone',
  'onboarding.exploreDemoFemale': 'Demo explore karein — Female',
  'onboarding.exploreDemoFemaleDesc': 'Ananya ki profile: Caramel depth, Olive undertone',
  'onboarding.createProfileBtn': 'Apni profile banaein',
  'onboarding.createProfileDesc': 'Apne analyses, wardrobe aur preferences save karein',
  'onboarding.back': 'Wapas',
  'onboarding.createProfileTitle': 'Apni profile banaein',
  'onboarding.createProfileSubtitle': 'Aapka data aapke device pe rehta hai. Koi server nahi, koi tracking nahi.',
  'onboarding.nameLabel': 'Pura naam',
  'onboarding.namePlaceholder': 'Apna naam enter karein',
  'onboarding.emailLabel': 'Email',
  'onboarding.emailPlaceholder': 'you@example.com',
  'onboarding.phoneLabel': 'Mobile (Optional)',
  'onboarding.phonePlaceholder': 'XXXXXXXXXX',
  'onboarding.phoneHint': 'Hum 6-digit OTP bhejenge verify karne ke liye. Password nahi chahiye.',
  'onboarding.genderLabel': 'Gender / Style',
  'onboarding.genderMale': 'Male',
  'onboarding.genderFemale': 'Female',
  'onboarding.genderUnisex': 'Unisex / All',
  'onboarding.consentLabel': 'Main Privacy Note se agree karta/karti hoon. Meri photos aur data mere device pe rehti hain.',
  'onboarding.privacyLink': 'Privacy Note',
  'onboarding.continue': 'Continue karein',
  'onboarding.verifyPhoneTitle': 'Apna phone verify karein',
  'onboarding.verifyPhoneSubtitle': 'Humne 6-digit code bheja hai',
  'onboarding.otpSentTo': 'OTP bheja gaya',
  'onboarding.otpDigitsLabel': 'Digit',
  'onboarding.resendIn': 'Resend in',
  'onboarding.resendCode': 'Code resend karein',
  'onboarding.verifyAndContinue': 'Verify karein aur continue karein',
  'onboarding.changeNumber': 'Number change karein ya wapas jao',
  'onboarding.demoModeOTP': 'Demo mode: OTP code ke liye toast check karein',
  'onboarding.completeTitle': 'Aap taiyaar hain!',
  'onboarding.completeSubtitle': 'DeepColor mein swagat hai. Chaliye aapke colors dhundhte hain.',
  'onboarding.enterDeepColor': 'DeepColor mein enter karein',
  // Profile
  'profile.title': 'Profile',
  'profile.switchProfile': 'Profile switch karein',
  'profile.addProfile': 'Profile add karein',
  'profile.editProfile': 'Profile edit karein',
  'profile.deleteProfile': 'Profile delete karein',
  'profile.preferences': 'Preferences',
  'profile.theme': 'Theme',
  'profile.language': 'Language',
  'profile.reduceMotion': 'Motion kam karein',
  'profile.autoSave': 'Analysis auto-save karein',
  'profile.cameraEnabled': 'Camera enable karein',
  'profile.exportData': 'Mera data export karein',
  'profile.deleteData': 'Saara data delete karein',
  'profile.demoReset': 'Demo reset karein',
  'profile.demoBadge': 'Demo',
  'profile.editProfileMenu': 'Profile edit karein',
  'profile.resetDemoMenu': 'Demo reset karein',
  'profile.exportDataMenu': 'Mera data export karein',
  'profile.exporting': 'Export ho raha hai...',
  'profile.deleteAllData': 'Mera saara data delete karein',
  'profile.switchAccount': 'Account switch karein',
  'profile.noProfiles': 'Abhi koi profile nahi hai',
  'profile.addProfileMenu': 'Profile add karein / Sign in karein',
  'profile.signOut': 'Sign out karein',
  'profile.editProfileTitle': 'Profile edit karein',
  'profile.nameLabel': 'Naam',
  'profile.genderLabel': 'Gender / Style',
  'profile.genderMale': 'Male',
  'profile.genderFemale': 'Female',
  'profile.genderAll': 'All',
  'profile.cancel': 'Cancel karein',
  'profile.save': 'Save karein',
  'profile.deleteConfirmTitle': 'Profile delete karein?',
  'profile.deleteConfirmMessage': 'Ye profile aur uska saara data (analyses, wardrobe, preferences) permanently delete ho jayega. Ye undo nahi ho sakta.',
  'profile.deletePermanently': 'Permanently delete karein',
  // Settings
  'settings.title': 'Settings',
  'settings.general': 'General',
  'settings.appearance': 'Appearance',
  'settings.data': 'Data & Privacy',
  'settings.about': 'About',
  'settings.version': 'Version',
  // Telemetry
  'telemetry.localOnly': '100% Local Processing',
  'telemetry.privacy': 'Aapki photos kabhi device se bahar nahi jaati',
  'telemetry.modelCached': 'Model Cached',
  'telemetry.inferenceTime': 'Inference Time',
  'telemetry.private': '100% Private',
  'telemetry.modelReady': 'Model Ready',
  'telemetry.loading': 'Loading...',
  'telemetry.cached': 'Cached',
  'telemetry.modelLoadTime': 'Model Load Time',
  'telemetry.lastInference': 'Last Inference',
  'telemetry.computeBackend': 'Compute Backend',
  'telemetry.modelCachedLabel': 'Model Cached',
  'telemetry.privacyLabel': 'Privacy',
  'telemetry.localOnlyLabel': 'Local Only',
  'telemetry.networkLabel': 'Network',
  'telemetry.networkLatency': '0ms Latency',
  // Skin tones
  'skinDepth.ivory': 'Ivory',
  'skinDepth.sand': 'Sand',
  'skinDepth.honey': 'Honey',
  'skinDepth.caramel': 'Caramel',
  'skinDepth.espresso': 'Espresso',
  // Undertones
  'undertone.cool': 'Cool',
  'undertone.warm': 'Warm',
  'undertone.neutral': 'Neutral',
  'undertone.olive': 'Olive',
  // Contrast
  'contrast.low': 'Low',
  'contrast.medium': 'Medium',
  'contrast.high': 'High',
  // Categories
  'category.top': 'Tops',
  'category.bottom': 'Bottoms',
  'category.layer': 'Layers',
  'category.footwear': 'Footwear',
  // Occasions
  'occasion.college-fit': 'College Fit',
  'occasion.placement-interview': 'Placement / Interview',
  'occasion.date-night': 'Date Night',
  'occasion.shaadi-festive': 'Shaadi / Festive',
  'occasion.party-night-out': 'Party / Night Out',
  'occasion.navratri': 'Navratri (9 Nights)',
  'occasion.diwali': 'Diwali',
  'occasion.holi': 'Holi',
  'occasion.eid': 'Eid',
  'occasion.karwa-chauth': 'Karwa Chauth',
  'occasion.pongal': 'Pongal',
  'occasion.onam': 'Onam',
  // Gender
  'gender.male': 'Male',
  'gender.female': 'Female',
  'gender.unisex': 'Unisex',
  // Errors
  'error.cameraPermission': 'Camera permission denied. Settings mein enable karein.',
  'error.imageUpload': 'Image upload failed. Phir try karein.',
  'error.analysisFailed': 'Analysis failed. Clear photo ke saath try karein.',
  'error.noFaceDetected': 'Face detect nahi hua. Face frame ke center mein rakhein.',
  'error.blurryImage': 'Image blur hai. Steady rakhein aur focus ke liye tap karein.',
  'error.overexposed': 'Image over/under exposed hai. Light source ki taraf muh karein.',
  'error.insufficientSkinPixels': 'Skin kam detect hui. Camera ke paas jao.',
  'error.invalidPhone': 'Valid 10-digit mobile number enter karein.',
  'error.otpExpired': 'OTP expire ho gaya. Naya request karein.',
  'error.otpInvalid': 'Invalid OTP. Phir try karein.',
  'error.otpMaxAttempts': 'Bahot attempts. Baad mein try karein.',
  'error.storageUnavailable': 'Storage unavailable. Kuch features kaam nahi karenge.',
  'error.networkError': 'Network error. Connection check karein.',
  // Success
  'success.analysisComplete': 'Skin tone analysis complete!',
  'success.itemSaved': 'Item wardrobe mein save ho gaya',
  'success.itemDeleted': 'Item wardrobe se delete ho gaya',
  'success.profileCreated': 'Profile successfully bani',
  'success.profileUpdated': 'Profile successfully update hui',
  'success.dataExported': 'Data successfully export hua',
  'success.otpSent': 'OTP successfully bheja gaya',
  'success.otpVerified': 'Phone successfully verify hua',
  // Chat
  'chat.title': 'Stylist AI se puchho',
  'chat.open': 'Stylist AI se puchho',
  'chat.close': 'Chat band karein',
  'chat.placeholder': 'Colors, outfits, occasions ke baare mein puchhein...',
  'chat.suggestions': 'Quick questions:',
  'chat.disclaimer': 'AI responses aapki profile ke basis par deterministic suggestions hain. Koi external API calls nahi.',
  'chat.noAnalysis': 'Personalized advice ke liye skin analysis chalayein',
};

// ---- Translation Map ----
export const allTranslations: Record<Language, Translations> = {
  en: translationsEn,
  hi: translationsHi,
  hinglish: translationsHinglish,
};

// ---- Hook for Translations ----

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children, initialLanguage = 'en' }: { children: ReactNode; initialLanguage?: Language }) {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window === 'undefined') return initialLanguage;
    try {
      const saved = localStorage.getItem('deepcolor_language') as Language | null;
      if (saved && ['en', 'hi', 'hinglish'].includes(saved)) {
        return saved;
      }
    } catch {
      // Ignore localStorage errors
    }
    return initialLanguage;
  });

  // Save language to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('deepcolor_language', language);
    } catch {
      // Ignore localStorage errors
    }
  }, [language]);

  const t = (key: TranslationKey): string => {
    const translations = allTranslations[language];
    return translations[key] || allTranslations.en[key] || key;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextType {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}

// ---- Helper function for non-React contexts ----
export function getTranslation(key: TranslationKey, language: Language = 'en'): string {
  return allTranslations[language][key] || allTranslations.en[key] || key;
}