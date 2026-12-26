#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
IDE="${IDEA_HOME:?Set IDEA_HOME to IntelliJ IDEA Community 2022.3.3}"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/classes/META-INF" "$work/plugins/relay/lib"
cp tools/idea/plugin.xml "$work/classes/META-INF/"
"$IDE/jbr/bin/javac" -proc:none --release 17 -cp "$IDE/lib/*" -d "$work/classes" tools/idea/Build.java
(cd "$work/classes"; zip -qr "$work/plugins/relay/lib/relay.jar" .)
export IDEA_PROPERTIES="$work/idea.properties"
export IDEA_VM_OPTIONS="$work/idea64.vmoptions"
cat >"$IDEA_PROPERTIES" <<PROPS
idea.config.path=$work/config
idea.system.path=$work/system
idea.plugins.path=$work/plugins
idea.log.path=$work/log
PROPS
cp "$IDE/bin/idea64.vmoptions" "$IDEA_VM_OPTIONS"
printf '\n-Djava.awt.headless=true\n-Didea.no.platform.update=true\n' >>"$IDEA_VM_OPTIONS"
"$IDE/bin/idea.sh" descentBuild "$PWD"
