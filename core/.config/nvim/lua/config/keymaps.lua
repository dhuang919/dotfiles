local k = vim.keymap

-- disable the command-line window
k.set("n", "q:", "")

-- unhighlight with esc
k.set("n", "<Esc>", ":noh<cr>", { desc = "Unhighlight" })

k.set("n", "<leader>w", ":wa<cr>", { desc = "Write all buffers", noremap = true, silent = true })

k.set("n", "<leader>d", function()
  vim.diagnostic.open_float({ focusable = false, source = "if_many" })
end, { desc = "Show diagnostics in float" })

-- mason ui
k.set("n", "<leader>m", "<cmd>Mason<cr>", { desc = "Mason" })

-- insert markdown code block
k.set("n", "<leader>`", "o```<cr><cr>```<esc>kA", { desc = "Insert code block" })

-- disable mouse/trackpad scrolling
k.set(
  { "n", "v", "i" },
  { "<ScrollWheelUp>", "<ScrollWheelDown>", "<ScrollWheelLeft>", "<ScrollWheelRight>" },
  "<Nop>",
  { silent = true }
)

-- deletes go to register 'd' instead of default register
k.set({"n", "x"}, "d", '"dd')
k.set({"n", "x"}, "D", '"dD')
k.set("n", "dd", '"ddd')

-- changes go to register 'c' instead of default register
k.set({"n", "x"}, "c", '"cc')
k.set({"n", "x"}, "C", '"cC')
k.set("n", "cc", '"ccc')

-- x goes to black hole
k.set({"n", "x"}, "x", '"_x')
