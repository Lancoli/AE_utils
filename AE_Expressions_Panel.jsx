/*
  AE Expressions Panel v1.0
  ScriptUI panel for After Effects (CC 2020+)
  Loads expressions from expressions.json and lets you
  search, filter and apply them to the selected property.

  Installation:
    1. Copy this file + expressions.json into:
       [AE]/Scripts/ScriptUI Panels/
    2. Restart AE → Window → AE Expressions Panel
*/

(function (thisObj) {

  // ─── helpers ───
  function getScriptFolder() {
    var f = new File($.fileName);
    return f.parent;
  }

  function loadExpressions() {
    var file = new File(getScriptFolder().fsName + "/expressions.json");
    if (!file.exists) {
      alert("expressions.json introuvable.\nPlace-le dans le même dossier que ce script.\n\n" + file.fsName);
      return [];
    }
    file.open("r");
    var raw = file.read();
    file.close();
    try {
      // ExtendScript n'a pas JSON natif — mini parser
      return eval("(" + raw + ")");
    } catch (e) {
      alert("Erreur de lecture du JSON :\n" + e.message);
      return [];
    }
  }

  // ─── data ───
  var TAGS = {
    boucle:     "Boucle",
    timing:     "Timing",
    valeur:     "Valeur",
    physique:   "Physique",
    texte:      "Texte",
    utilitaire: "Utilitaire"
  };

  var ALL_EXPR = loadExpressions();

  // ─── UI build ───
  function buildUI(thisObj) {
    var win = (thisObj instanceof Panel)
      ? thisObj
      : new Window("palette", "AE Expressions", undefined, { resizeable: true });

    win.orientation = "column";
    win.alignChildren = ["fill", "top"];
    win.spacing = 6;
    win.margins = 8;

    // ── search row ──
    var searchGrp = win.add("group");
    searchGrp.alignment = ["fill", "top"];
    searchGrp.add("statictext", undefined, "Rechercher :");
    var searchInput = searchGrp.add("edittext", undefined, "");
    searchInput.characters = 22;
    searchInput.alignment = ["fill", "center"];

    // ── filter row ──
    var filterGrp = win.add("group");
    filterGrp.alignment = ["fill", "top"];
    filterGrp.add("statictext", undefined, "Filtre :");
    var filterDD = filterGrp.add("dropdownlist", undefined,
      ["Tous"].concat(Object.keys(TAGS).map(function (k) { return TAGS[k]; }))
    );
    filterDD.selection = 0;

    // ── list ──
    var listBox = win.add("listbox", undefined, [],
      { numberOfColumns: 2, showHeaders: true,
        columnTitles: ["Expression", "Tag"],
        columnWidths: [200, 70] }
    );
    listBox.alignment = ["fill", "fill"];
    listBox.preferredSize.height = 260;

    // ── info area ──
    var infoGrp = win.add("group");
    infoGrp.orientation = "column";
    infoGrp.alignChildren = ["fill", "top"];
    infoGrp.alignment = ["fill", "top"];

    var descText = infoGrp.add("statictext", undefined, "Sélectionne une expression.", { multiline: true });
    descText.preferredSize.height = 40;
    descText.alignment = ["fill", "top"];

    // ── buttons ──
    var btnGrp = win.add("group");
    btnGrp.alignment = ["fill", "top"];
    var applyBtn = btnGrp.add("button", undefined, "Appliquer");
    applyBtn.alignment = ["fill", "center"];
    applyBtn.enabled = false;

    var copyBtn = btnGrp.add("button", undefined, "Copier");
    copyBtn.alignment = ["fill", "center"];
    copyBtn.enabled = false;

    // ── count ──
    var countText = win.add("statictext", undefined, ALL_EXPR.length + " expressions chargées");
    countText.alignment = ["fill", "bottom"];
    countText.graphics.foregroundColor = countText.graphics.newPen(
      countText.graphics.PenType.SOLID_COLOR, [0.5, 0.5, 0.5], 1
    );

    // ─── populate / filter ───
    function populateList() {
      listBox.removeAll();
      var q = searchInput.text.toLowerCase();
      var selTag = filterDD.selection ? filterDD.selection.text : "Tous";

      for (var i = 0; i < ALL_EXPR.length; i++) {
        var e = ALL_EXPR[i];
        var tagLabel = TAGS[e.tag] || e.tag;

        // tag filter
        if (selTag !== "Tous" && tagLabel !== selTag) continue;

        // search filter
        if (q !== "") {
          var haystack = (e.title + " " + e.desc + " " + e.tag + " " + (e.props || []).join(" ")).toLowerCase();
          if (haystack.indexOf(q) === -1) continue;
        }

        var item = listBox.add("item", e.title);
        item.subItems[0].text = tagLabel;
        item.exprIndex = i; // store original index
      }

      var n = listBox.items.length;
      countText.text = n + " / " + ALL_EXPR.length + " expressions";
      applyBtn.enabled = false;
      copyBtn.enabled = false;
      descText.text = "Sélectionne une expression.";
    }

    // ─── events ───
    searchInput.onChanging = function () { populateList(); };
    filterDD.onChange = function () { populateList(); };

    listBox.onChange = function () {
      if (!listBox.selection) {
        applyBtn.enabled = false;
        copyBtn.enabled = false;
        descText.text = "Sélectionne une expression.";
        return;
      }
      var e = ALL_EXPR[listBox.selection.exprIndex];
      descText.text = e.desc;
      applyBtn.enabled = true;
      copyBtn.enabled = true;
    };

    // ── apply expression ──
    applyBtn.onClick = function () {
      if (!listBox.selection) return;
      var e = ALL_EXPR[listBox.selection.exprIndex];

      app.beginUndoGroup("AE Expressions — " + e.title);
      try {
        var comp = app.project.activeItem;
        if (!(comp instanceof CompItem)) {
          alert("Ouvre une composition d'abord.");
          return;
        }
        var props = comp.selectedProperties;
        if (!props || props.length === 0) {
          alert("Sélectionne une propriété dans la timeline\navant d'appliquer l'expression.");
          return;
        }
        var applied = 0;
        for (var p = 0; p < props.length; p++) {
          var prop = props[p];
          if (prop.canSetExpression) {
            prop.expression = e.code;
            applied++;
          }
        }
        if (applied === 0) {
          alert("Aucune des propriétés sélectionnées ne supporte les expressions.");
        }
      } catch (err) {
        alert("Erreur : " + err.message);
      }
      app.endUndoGroup();
    };

    // ── copy to clipboard (AE hack — write temp file then read) ──
    copyBtn.onClick = function () {
      if (!listBox.selection) return;
      var e = ALL_EXPR[listBox.selection.exprIndex];
      // ExtendScript clipboard via system command
      var code = e.code;
      try {
        if ($.os.indexOf("Win") !== -1) {
          // Windows — use clip.exe via temp file to avoid escaping issues
          var tmp = new File(Folder.temp.fsName + "/ae_expr_clip.txt");
          tmp.open("w");
          tmp.write(code);
          tmp.close();
          system.callSystem('cmd /c "type "' + tmp.fsName + '" | clip"');
          tmp.remove();
        } else {
          // macOS
          var tmp2 = new File(Folder.temp.fsName + "/ae_expr_clip.txt");
          tmp2.open("w");
          tmp2.write(code);
          tmp2.close();
          system.callSystem('cat "' + tmp2.fsName + '" | pbcopy');
          tmp2.remove();
        }
        copyBtn.text = "Copié !";
        $.sleep(800);
        copyBtn.text = "Copier";
      } catch (err) {
        alert("Erreur copie : " + err.message);
      }
    };

    // ─── init ───
    populateList();

    if (win instanceof Window) {
      win.center();
      win.show();
    }

    win.onResizing = win.onResize = function () { this.layout.resize(); };

    return win;
  }

  buildUI(thisObj);

})(this);
