param([string]$DocsDir, [string]$OutDir)
Add-Type -AssemblyName System.IO.Compression.FileSystem
New-Item -ItemType Directory -Force $OutDir | Out-Null

function Read-ZipXml($zip, $name) {
    $e = $zip.GetEntry($name); if (-not $e) { return $null }
    $sr = New-Object System.IO.StreamReader($e.Open(), [Text.Encoding]::UTF8)
    $t = $sr.ReadToEnd(); $sr.Close(); return [xml]$t
}

# ---------- DOCX ----------
function Convert-Docx($path, $out) {
    $zip = [IO.Compression.ZipFile]::OpenRead($path)
    $doc = Read-ZipXml $zip 'word/document.xml'
    $ns = New-Object Xml.XmlNamespaceManager($doc.NameTable)
    $ns.AddNamespace('w', 'http://schemas.openxmlformats.org/wordprocessingml/2006/main')
    $sb = New-Object Text.StringBuilder

    function Get-ParaText($p) {
        $txt = ''
        foreach ($n in $p.SelectNodes('.//w:t|.//w:tab|.//w:br', $ns)) {
            if ($n.LocalName -eq 't') { $txt += $n.InnerText }
            elseif ($n.LocalName -eq 'tab') { $txt += "`t" }
            else { $txt += ' ' }
        }
        return $txt
    }

    $body = $doc.SelectSingleNode('//w:body', $ns)
    foreach ($node in $body.ChildNodes) {
        if ($node.LocalName -eq 'p') {
            $t = Get-ParaText $node
            $style = $node.SelectSingleNode('w:pPr/w:pStyle/@w:val', $ns)
            $prefix = ''
            if ($style) {
                $s = $style.Value
                if ($s -match '^(Heading|Ttulo|Titulo|T.tulo)(\d)$') { $prefix = ('#' * [int]$Matches[2]) + ' ' }
                elseif ($s -match '^(Title|Puesto)$') { $prefix = '# ' }
            }
            if ($node.SelectSingleNode('w:pPr/w:numPr', $ns)) { $prefix = '- ' }
            if ($node.SelectSingleNode('.//w:drawing|.//w:pict', $ns)) { [void]$sb.AppendLine('[imagen]') }
            if ($t.Trim()) { [void]$sb.AppendLine($prefix + $t.Trim()); [void]$sb.AppendLine() }
        }
        elseif ($node.LocalName -eq 'tbl') {
            $rows = $node.SelectNodes('w:tr', $ns); $first = $true
            foreach ($r in $rows) {
                $cells = @()
                foreach ($c in $r.SelectNodes('w:tc', $ns)) {
                    $ct = ($c.SelectNodes('w:p', $ns) | ForEach-Object { (Get-ParaText $_).Trim() } | Where-Object { $_ }) -join ' / '
                    $cells += ($ct -replace '\|', '\|')
                }
                [void]$sb.AppendLine('| ' + ($cells -join ' | ') + ' |')
                if ($first) { [void]$sb.AppendLine('|' + (' --- |' * $cells.Count)); $first = $false }
            }
            [void]$sb.AppendLine()
        }
    }
    $zip.Dispose()
    [IO.File]::WriteAllText($out, $sb.ToString(), (New-Object Text.UTF8Encoding($false)))
}

# ---------- XLSX ----------
function Convert-Xlsx($path, $out) {
    $zip = [IO.Compression.ZipFile]::OpenRead($path)
    $shared = @()
    $ss = Read-ZipXml $zip 'xl/sharedStrings.xml'
    if ($ss) { foreach ($si in $ss.sst.si) { $shared += (($si.SelectNodes('.//*[local-name()="t"]') | ForEach-Object { $_.InnerText }) -join '') } }
    $wb = Read-ZipXml $zip 'xl/workbook.xml'
    $rels = Read-ZipXml $zip 'xl/_rels/workbook.xml.rels'
    $sb = New-Object Text.StringBuilder
    foreach ($sh in $wb.workbook.sheets.sheet) {
        $rid = $sh.GetAttribute('id', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships')
        $target = ($rels.Relationships.Relationship | Where-Object { $_.Id -eq $rid }).Target
        $target = $target -replace '^/xl/', '' -replace '^/', ''
        $x = Read-ZipXml $zip ('xl/' + $target)
        [void]$sb.AppendLine("## Hoja: $($sh.name)"); [void]$sb.AppendLine()
        $first = $true
        foreach ($row in $x.worksheet.sheetData.row) {
            $vals = @{}; $max = 0
            foreach ($c in $row.c) {
                $ref = $c.r -replace '\d', ''
                $col = 0; foreach ($ch in $ref.ToCharArray()) { $col = $col * 26 + ([int]$ch - 64) }
                $v = ''
                if ($c.t -eq 's') { $v = $shared[[int]$c.v] }
                elseif ($c.t -eq 'inlineStr') { $v = $c.is.InnerText }
                elseif ($c.v) { $v = [string]$c.v }
                elseif ($c.f) { $v = '=' + $c.f.InnerText }
                $vals[$col] = ($v -replace "`r?`n", ' ' -replace '\|', '\|')
                if ($col -gt $max) { $max = $col }
            }
            if ($max -eq 0) { continue }
            $cells = 1..$max | ForEach-Object { if ($vals.ContainsKey($_)) { $vals[$_] } else { '' } }
            if (-not (($cells -join '').Trim())) { continue }
            [void]$sb.AppendLine('| ' + ($cells -join ' | ') + ' |')
            if ($first) { [void]$sb.AppendLine('|' + (' --- |' * $max)); $first = $false }
        }
        [void]$sb.AppendLine()
    }
    $zip.Dispose()
    [IO.File]::WriteAllText($out, $sb.ToString(), (New-Object Text.UTF8Encoding($false)))
}

foreach ($f in Get-ChildItem $DocsDir -File) {
    $o = Join-Path $OutDir ($f.BaseName + '.md')
    $ext = $f.Extension.ToLower()
    if ($ext -eq '.docx') { Convert-Docx $f.FullName $o; "OK $o" }
    elseif ($ext -eq '.xlsx') { Convert-Xlsx $f.FullName $o; "OK $o" }
}
