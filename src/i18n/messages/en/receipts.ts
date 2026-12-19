const receipts = {
  label: "Receipt (optional)",
  replace: "Replace the receipt",
  open: "Receipt",
  remove: "Remove receipt",
  hint: "A photo or PDF of a receipt fills in the expense.",
  nothing: "Couldn't find a total or merchant on this receipt. Fill the expense in by hand.",
  fields: {
    title: "title",
    amount: "amount",
    currency: "currency",
    date: "date",
    category: "category",
  },
  errors: {
    chooseFile: "Choose a receipt photo or PDF.",
    readFailed: "Couldn't read this receipt. Fill the expense in by hand.",
  },
};

export default receipts;
