-- Initial client inventory; keep it aligned with package.json and the OpenAPI source.
let Schema =
      https://raw.githubusercontent.com/shinzui/mori-schema/3522f4a51181d73c9c90fc27a7c0838bd29ae95f/package.dhall
        sha256:dcb19e2312e790bad14e622cc98a1281cd2298c5b564a2f0d0534d3c718d8803

let source = Schema.MoriRef::{
      , namespace = "shinzui", name = "mondo"
      }

in Schema.Project::{
  , project = Schema.ProjectIdentity::{
    , name = "mondo-ts-client", namespace = "shinzui"
    , type = Schema.PackageType.Client, language = Schema.Language.TypeScript
    , description = Some "mondo-ts-client OpenAPI TypeScript client"
    , lifecycle = Schema.Lifecycle.Experimental
    }
  , repos = [ Schema.Repo::{ name = "mondo-ts-client" } ]
  , packages = [ Schema.Package::{
    , name = "mondo-ts-client"
    , type = Schema.PackageType.Client, language = Schema.Language.TypeScript
    , visibility = Schema.Visibility.Private
    , runtime = { deployable = False, exposesApi = False }
    , apiSource = Some Schema.ApiSource::{
      , project = "shinzui/mondo"
      , projectRef = Some source
      , specPath = Some "docs/openapi.json"
      , api = Some "mondo-api"
      }
    } ]
  , dependencies = [ "shinzui/mondo" ]
  , dependencyRefs = [ source ]
  , docs = [ Schema.DocRef::{
    , key = "readme", kind = Schema.DocKind.Guide, audience = Schema.DocAudience.User
    , location = Schema.DocLocation.RepoPath "README.md"
    } ]
}
