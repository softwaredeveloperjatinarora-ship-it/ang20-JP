import { Routes } from '@angular/router';
export const routes: Routes = [

 
  {
    path: 'Home',
    loadComponent: () =>
      import('./webPages/home-page/home-page').then((m) => m.HomePage),
  },
  {
    path: '',
    redirectTo: 'Home',
    pathMatch: 'full',
  },
  {
    path: ':Id/:name/About',
    loadComponent: () =>
      import('./webPages/journal-About/About').then(m => m.JournalAboutComponents)
  },
  {
    path: ':Id/:name/EditorialBoard',
    loadComponent: () =>
      import('./webPages/Editors-Board/EditorBoard').then(m => m.JournalEditorBoardComponent)
  },
  {
    path: ':Id/:name/ExternalLogin',
    loadComponent: () => import('./webPages/ExternalUserLogin/externalUserLogin').then(m => m.ExternalUserLoginComponent)

  },
  {
    path: 'ExternalLogin',
    loadComponent: () => import('./webPages/ExternalUserLogin/externalUserLogin').then(m => m.ExternalUserLoginComponent)
  },
  {
    path: ':Id/:name/SubmitManuScript',
    loadComponent: () => import('./webPages/SubmitManuscript/submitManuScript.component').then(m => m.SubmitManuScriptComponent)
  },
      // {
      //   path: ':Id/:name/GetIssues',
      //   // component:JournalAboutComponent,
      //   loadChildren: () => import('./views/pages/JournalIssuesDetails/JournalIssuesDetails.module').then(m => m.JournalIssuesDetailsModule)
      // },
      // {
      //   path: ":Id/:name/EditorialBoard",
      //   loadChildren: () => import('./views/pages/journal-editor-board/journal-editor-board.component.module').then(m => m.JournalEditorBoardComponentModule)
      // },
      // {
      //   path: ":Id/:name/AuthorGuidelines/ManuScriptPrepare",
      //   loadChildren: () => import('./views/pages/AuthorGuidelines/manuscript-preparation/manuscript-preparation.component.module').then(m => m.ManuScriptPreparationComponentModule)
      // },
      // {
      //   path: ":Id/:name/AuthorGuidelines/ManuScriptWorkFlow",
      //   loadChildren: () => import('./views/pages/AuthorGuidelines/manuscript-workflow/manuscript-workflow.component.module').then(m => m.ManuScriptWorkflowComponentModule)
      // },
      // // Policies Routes
      // {
      //   path: ":Id/:name/Policies/EditorialPolicy",
      //   loadChildren: () => import('./views/pages/JournalPolicies/editorial-policy/editorial-policy.component.module').then(m => m.EditorialPolicyComponentModule)
      // },

      // {
      //   path: ":Id/:name/Policies/PeerReviewPolicy",
      //   loadChildren: () => import('./views/pages/JournalPolicies/peer-review-policy/peer-review-policy.component.module').then(m => m.PeerReviewPolicyComponentModule)
      // },

      // {
      //   path: ":Id/:name/Policies/OpenAccessPolicy",
      //   loadChildren: () => import('./views/pages/JournalPolicies/open-access-policy/open-access-policy.component.module').then(m => m.OpenAccessPolicyComponentModule)
      // },
      // {
      //   path: ":Id/:name/Policies/PlagiarismPolicy",
      //   loadChildren: () => import('./views/pages/JournalPolicies/plagriasm-policy/plagrism-policy.component.module').then(m => m.PlagriasmPolicyComponentModule)
      // },
      // {
      //   path: ":Id/:name/Policies/PublicationChargePolicy",
      //   loadChildren: () => import('./views/pages/JournalPolicies/publication-charge-policy/publication-charge-policy.component.module').then(m => m.PublicationChargePolicyComponentModule)
      // },

      // {
      //   path: ":Id/:name/Policies/ComplaintPolicy",
      //   loadChildren: () => import('./views/pages/JournalPolicies/complaint-policy/complaint-policy.component.module').then(m => m.ComplaintPolicyComponentModule)
      // },
      // {
      //   path: ":Id/:name/Policies/CopyrightPolicy",
      //   loadChildren: () => import('./views/pages/JournalPolicies/copyrightand-licensingpolicy/copyrightand-licensingpolicy.component.module').then(m => m.CopyrightandLicensingpolicyComponentModule)
      // },
      // {
      //   path: ":Id/:name/Policies/ConflictInterestPolicy",
      //   loadChildren: () => import('./views/pages/JournalPolicies/interest-confilict-policy/interest-conflict-policy.component.module').then(m => m.InterestConfilictPolicyComponentModule)
      // },

      // {
      //   path: ":Id/:name/Policies/CorrectionsRetractionPolicy",
      //   loadChildren: () => import('./views/pages/JournalPolicies/corection-retraction-policy/corection-retraction-policy.component.module').then(m => m.CorectionRetractionPolicyComponentModule)
      // },
      // {
      //   path: ":Id/:name/Policies/CrossMarkPolicy",
      //   loadChildren: () => import('./views/pages/JournalPolicies/cross-mark-policy/cross-mark-policy.component.module').then(m => m.CrossMarkPolicyComponentModule)
      // },

      // {
      //   path: ":Id/:name/Policies/DigitalandSelfPolicy",
      //   loadChildren: () => import('./views/pages/JournalPolicies/digital-self-archiving-policy/digital-self-archiving-policy.component.module').then(m => m.DigitalSelfArchivingPolicyComponentModule)
      // },
      // {
      //   path: ":Id/:name/SubmitManuScript",
      //   // component:SubmitManuScriptComponentModule
      //   loadChildren: () => import('./views/pages/submitManuScript/submitManuScript.module').then(m => m.submitManuScriptComponentModule)
      // },
      // {
      //   path: ":Id/:name/MyManuScript",
      //   component: ManuScriptReportComponent,
      //   // component:SubmitManuScriptComponentModule
      //   // loadChildren: () => import('./views/pages/SubmitManuScript/SubmitManuScript.module').then(m => m.SubmitManuScriptComponentModule)
      // },


];

