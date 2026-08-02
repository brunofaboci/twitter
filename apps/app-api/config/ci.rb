# Run using bin/ci
#
# Precisa de Mongo e Redis alcancaveis: rode dentro do container
# (`make sh` e depois `bin/ci`), nao no host.

CI.run do
  step "Setup", "bin/setup"

  step "Style: Ruby", "bin/rubocop"

  step "Security: Gem audit", "bin/bundler-audit"

  step "Security: Brakeman", "bin/brakeman --quiet --no-pager --exit-on-warn"

  step "Tests: RSpec", "bin/rspec"

  # Optional: set a green GitHub commit status to unblock PR merge.
  # Requires the `gh` CLI and `gh extension install basecamp/gh-signoff`.
  # if success?
  #   step "Signoff: All systems go. Ready for merge and deploy.", "gh signoff"
  # else
  #   failure "Signoff: CI failed. Do not merge or deploy.", "Fix the issues and try again."
  # end
end
