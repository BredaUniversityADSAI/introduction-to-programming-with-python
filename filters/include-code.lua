-- Fills a code block with the contents of a file, so code quoted on a page (such as the copy of
-- DeepSeek-V3's generate.py in assets/deepseek-v3/) is kept in one file instead of pasted into the page.
--
--   ```{#generate-py .python code-line-numbers="true" include="../../assets/deepseek-v3/generate.py"}
--   ```
--
-- The path is relative to the page. A missing file stops the render, so a broken path can't go
-- live as an empty block.

local function page_dir()
  local input = quarto.doc.input_file
  return input and input:match("^(.*)/[^/]*$") or "."
end

function CodeBlock(block)
  local path = block.attributes["include"]
  if not path then
    return nil
  end
  local full_path = path:sub(1, 1) == "/" and path or (page_dir() .. "/" .. path)
  local file = io.open(full_path, "r")
  if not file then
    error("include-code.lua: cannot open " .. full_path)
  end
  local text = file:read("a")
  file:close()
  block.text = text:gsub("\n$", "")
  block.attributes["include"] = nil
  return block
end
