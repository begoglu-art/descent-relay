package relay;

import com.intellij.openapi.application.*;
import com.intellij.lexer.HtmlLexer;
import static com.intellij.psi.xml.XmlTokenType.*;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.*;
import static java.nio.charset.StandardCharsets.UTF_8;

/** IntelliJ IDEA command that links the release using the IDE's HTML lexer. */
public final class Build implements ApplicationStarter {
  static final String SLOT = "// @include approach.js";
  static String hash(String s) throws Exception {
    return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(s.getBytes(UTF_8)));
  }
  static void require(boolean condition, String message) {
    if (!condition) throw new IllegalArgumentException(message);
  }
  record Bundle(String html, int count, int ids) {}
  static Bundle link(String html, String js) {
    var lexer = new HtmlLexer();
    var ids = new HashMap<String,String>();
    String name = null, attr = null;
    int position = -1, tags = 0;
    boolean inTag = false, inScript = false;
    for (lexer.start(html); lexer.getTokenType() != null; lexer.advance()) {
      var type = lexer.getTokenType();
      String token = lexer.getTokenText();
      if (type == XML_START_TAG_START) {
        inTag = true;
        tags++;
        name = attr = null;
      } else if (type == XML_END_TAG_START) {
        inScript = false;
      } else if (type == XML_TAG_END || type == XML_EMPTY_ELEMENT_END) {
        inScript = inTag && "script".equals(name);
        inTag = false;
      } else if (inTag && (type == XML_NAME || type == XML_TAG_NAME)) {
        if (name == null) {
          name = token.toLowerCase(Locale.ROOT);
          require(!name.equals("link"), "External link");
          if (name.equals("script")) require(position == -1, "Extra script");
        } else {
          attr = token;
          require(!"src".equalsIgnoreCase(attr), "External resource on " + name);
        }
      } else if (inTag && type == XML_ATTRIBUTE_VALUE_TOKEN && "id".equals(attr)) {
        require(ids.put(token, name) == null, "Duplicate id " + token);
      } else if (inScript && token.contains(SLOT)) {
        position = lexer.getTokenStart() + token.indexOf(SLOT);
      }
    }
    require(position >= 0 && html.indexOf(SLOT) == position && html.lastIndexOf(SLOT) == position, "Missing or duplicate approach slot");
    require("canvas".equals(ids.get("game")), "Missing flight canvas");
    for (String key : List.of("flightLeft","flightRight","flightFire","deploy","dock","start","sound","ghostBtn","kit0","kit1","kit2","kit3"))
      require("button".equals(ids.get(key)), "Missing flight button " + key);
    require(ids.keySet().containsAll(List.of("vertical","horizontal","fuelBar","time","overlay","leaders","launchGuide","countIn","readyText","recordHint")), "Missing HUD");
    require(!js.toLowerCase(Locale.ROOT).contains("</script"), "Invalid inline JS");
    return new Bundle(html.substring(0,position) + js.stripTrailing() + html.substring(position+SLOT.length()),tags,ids.size());
  }
  public String getCommandName() { return "descentBuild"; }
  public boolean isHeadless() { return true; }
  public void main(List<String> args) {
    try {
      var root = Path.of(args.get(1));
      var build = ApplicationInfo.getInstance().getBuild().asString();
      String source = Files.readString(root.resolve("src/index.html"));
      String js = Files.readString(root.resolve("src/approach.js"));
      Bundle result = ApplicationManager.getApplication().runReadAction(
        (com.intellij.openapi.util.Computable<Bundle>) () -> link(source,js));
      String evidence = "Descent Relay | IntelliJ IDEA " + build +
        " | descentBuild IDE command\nHTML lexer checks passed: " + result.count + " tags, " + result.ids +
        " unique static IDs, flight canvas, buttons, HUD and offline script slot.\nSHA-256\n" +
        hash(source) + "  src/index.html\n" + hash(js) + "  src/approach.js\n" +
        hash(result.html) + "  dist/index.html\n";
      Files.createDirectories(root.resolve("dist"));
      Files.writeString(root.resolve("dist/index.html"),result.html);
      Files.writeString(root.resolve("BUILD-EVIDENCE.txt"),evidence);
      System.out.print(evidence);
      System.exit(0);
    } catch (Throwable t) {
      t.printStackTrace();
      System.exit(1);
    }
  }
}
