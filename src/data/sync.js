// For every lecture topic (in order): the slide page where it starts (p) and where it starts in
// Meni's notes (mn = [page, fraction of page height]) — assets/pdf/meni-notes.pdf, one document for the whole course.
// The English bguspl pages (docs) are kept for reference and for the tutorials.
export const MENI_PDF = "assets/pdf/meni-notes.pdf";
export const SYNC = {
  1: {
    docs: ["course-overview", "runtime-environments"],
    topics: [
      { p: 2, mn: [1, 0.21] },
      { p: 3, mn: [1, 0.891] },
      { p: 4, mn: [2, 0.591] },
      { p: 7, mn: [5, 0.121] },
      { p: 9, mn: [6, 0.504] },
      { p: 11, mn: [7, 0.28] },
      { p: 12, mn: [8, 0.121] },
    ],
  },
  2: {
    docs: ["stack-heap-gc"],
    topics: [
      { p: 1, mn: [10, 0.21] },
      { p: 2, mn: [11, 0.584] },
      { p: 3, mn: [12, 0.26] },
      { p: 5, mn: [12, 0.419] },
      { p: 5, mn: [12, 0.8] },
      { p: 6, mn: [13, 0.295] },
      { p: 7, mn: [14, 0.382] },
      { p: 9, mn: [17, 0.086] },
    ],
  },
  3: {
    docs: ["cpp-pointers", "cpp-resources"],
    topics: [
      { p: 3, mn: [18, 0.086] },
      { p: 4, mn: [18, 0.418] },
      { p: 5, mn: [20, 0.444] },
      { p: 7, mn: [20, 0.886] },
      { p: 9, mn: [23, 0.446] },
      { p: 11, mn: [25, 0.447] },
      { p: 13, mn: [29, 0.089] },
      { p: 16, mn: [32, 0.089] },
      { p: 19, mn: [38, 0.183] },
      { p: 21, mn: [39, 0.719] },
    ],
  },
  4: {
    docs: ["cpp-oop"],
    topics: [
      { p: 2, mn: [43, 0.117] },
      { p: 3, mn: [44, 0.744] },
      { p: 4, mn: [45, 0.539] },
      { p: 5, mn: [46, 0.237] },
      { p: 6, mn: [49, 0.089] },
      { p: 7, mn: [50, 0.276] },
      { p: 10, mn: [51, 0.484] },
    ],
  },
  5: {
    docs: ["procs-threads-and-fibers", "thread-safety1", "testing"],
    topics: [
      { p: 1, mn: [54, 0.775] },
      { p: 2, mn: [55, 0.702] },
      { p: 4, mn: [57, 0.293] },
      { p: 6, mn: [59, 0.154] },
      { p: 7, mn: [61, 0.825] },
      { p: 8, mn: [62, 0.68] },
      { p: 12, mn: [68, 0.171] },
      { p: 12, mn: [70, 0.282] },
    ],
  },
  6: {
    docs: ["thread-safety1", "thread-safety2"],
    topics: [
      { p: 5, mn: [72, 0.435] },
      { p: 6, mn: [73, 0.331] },
      { p: 7, mn: [73, 0.633] },
      { p: 8, mn: [76, 0.086] },
      { p: 11, mn: [78, 0.152] },
      { p: 12, mn: [81, 0.322] },
      { p: 14, mn: [82, 0.575] },
      { p: 16, mn: [84, 0.824] },
    ],
  },
  7: {
    docs: ["thread-safety2", "liveliness-and-performance"],
    topics: [
      { p: 1, mn: [88, 0.105] },
      { p: 3, mn: [89, 0.628] },
      { p: 4, mn: [92, 0.264] },
      { p: 6, mn: [93, 0.689] },
      { p: 8, mn: [96, 0.758] },
      { p: 9, mn: [99, 0.18] },
      { p: 12, mn: [101, 0.768] },
      { p: 16, mn: [105, 0.662] },
      { p: 20, mn: [110, 0.115] },
    ],
  },
  8: {
    docs: ["communication-overview", "application-level-proto", "reactor", "cis"],
    topics: [
      { p: 1, mn: [118, 0.124] },
      { p: 4, mn: [120, 0.433] },
      { p: 5, mn: [121, 0.763] },
      { p: 6, mn: [122, 0.472] },
      { p: 7, mn: [124, 0.356] },
      { p: 9, mn: [127, 0.107] },
      { p: 11, mn: [129, 0.372] },
      { p: 13, mn: [132, 0.106] },
      { p: 16, mn: [136, 0.134] },
      { p: 22, mn: [143, 0.218] },
      { p: 34, mn: [158, 0.205] },
    ],
  },
  9: {
    docs: ["persistence", "sql-python"],
    topics: [
      { p: 1, mn: [166, 0.123] },
      { p: 2, mn: [167, 0.508] },
      { p: 3, mn: [169, 0.199] },
      { p: 5, mn: [170, 0.515] },
      { p: 7, mn: [172, 0.77] },
      { p: 9, mn: [176, 0.117] },
      { p: 11, mn: [179, 0.32] },
      { p: 16, mn: [185, 0.245] },
      { p: 21, mn: [190, 0.728] },
    ],
  },
};

// Meni's practical-session pages shown in each lecture's tutorial tab
export const PS = {
  1: ["ps01-linux", "ps01-hello", "ps01-makefile", "ps01-types"],
  2: ["ps02"],
  3: ["ps03"],
  4: ["ps04"],
  5: ["ps05"],
  6: ["ps06"],
  7: ["ps07", "ps08"],
  8: ["ps09", "ps10", "ps11"],
  9: ["ps12", "ps13"],
};
