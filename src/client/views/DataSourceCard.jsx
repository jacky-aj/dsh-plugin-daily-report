import React from "react";
import { useApp } from "../context.jsx";
import { scanDirProblem } from "../helpers.js";
import { CheckIcon, ChevronIcon, CloseIcon, ExpandIcon, FolderIcon, InfoDot, ListIcon, PlusIcon, ScanIcon, TestIcon, TrashIcon } from "../icons.jsx";

function GroupPicker({
  groups,
  activeGroup,
  editing,
  draftName,
  setDraftName,
  onChoose,
  onSubmit,
  onCancel,
  t,
}) {
  if (editing) {
    return (
      <div className="dsdr-group-edit">
        <input
          className="dsdr-input dsdr-group-name"
          value={draftName}
          autoFocus={true}
          onChange={(event) => setDraftName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") onSubmit();
            if (event.key === "Escape") onCancel();
          }}
          placeholder={t("group.namePlaceholder", "分组名称")}
          aria-label={editing === "rename" ? t("group.rename", "重命名分组") : t("group.add", "新建分组")}
        />
        <button type="button" className="dsdr-btn dsdr-btn-primary dsdr-btn-with-icon" onClick={onSubmit}>
          <CheckIcon size={14} />
          <span>{editing === "rename" ? t("group.save", "保存") : t("group.create", "创建")}</span>
        </button>
        <button type="button" className="dsdr-btn dsdr-btn-with-icon" onClick={onCancel}>
          <CloseIcon size={14} />
          <span>{t("confirm.cancel", "取消")}</span>
        </button>
      </div>
    );
  }
  return (
    <select
      className="dsdr-input dsdr-group-select"
      value={activeGroup ? activeGroup.id : ""}
      onChange={(event) => onChoose(event.target.value)}
      aria-label={t("group.current", "当前分组")}
    >
      {groups.map((group) => (
        <option value={group.id} key={group.id}>
          {group.name}
        </option>
      ))}
      <option value="__new__">{"+ " + t("group.add", "新建分组") + "…"}</option>
      <option value="__rename__">{t("group.rename", "重命名分组") + "…"}</option>
      {groups.length > 1 ? (
        <option value="__remove__">{t("group.remove", "删除分组") + "…"}</option>
      ) : null}
    </select>
  );
}

export function DataSourceCard() {
  const {
    settings,
    setSettings,
    updateGit,
    removeGit,
    addGit,
    gitBatchOpen = false,
    setGitBatchOpen = () => {},
    gitBatchText = "",
    setGitBatchText = () => {},
    addGitBatch = () => 0,
    batchMenuOpen = false,
    setBatchMenuOpen = () => {},
    gitSelectMode = false,
    setGitSelectMode = () => {},
    selectedGitKeys = [],
    toggleGitSelected = () => {},
    selectAllGit = () => {},
    removeSelectedGit = async () => 0,
    exitGitSelect = () => {},
    updateDoc,
    removeDoc,
    addDoc,
    showScan,
    scanDir,
    setScanDir,
    scanAndAdd,
    scanning,
    scanError,
    scanMessage,
    pickScanDirectory,
    toggleScan,
    testSources,
    testingSources,
    testError,
    testResults,
    dataSourceTab,
    setDataSourceTab,
    groups = [],
    activeGroup = null,
    groupEditing = "",
    groupDraft = "",
    setGroupDraft = () => {},
    chooseGroup = () => {},
    submitGroup = () => {},
    cancelGroupEdit = () => {},
    switchGroup = () => {},
    addGroup = () => false,
    renameGroup = () => false,
    removeGroup = async () => false,
    confirm = async () => true,
    t,
  } = useApp();
  const [gitManualOpen, setGitManualOpen] = React.useState(false);
  // The author filters are almost never changed, so they stay folded and the
  // row shows what is currently active instead.
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const filterParts = [
    settings.mineOnly !== false ? t("git.mine", "仅统计我的提交") : t("git.mineOff", "全部作者"),
    settings.excludeMerges !== false ? t("git.excludeMerges", "排除 merge commit") : t("git.mergesOn", "包含 merge commit"),
  ];
  if (settings.mineOnly !== false && (settings.authorEmails || "").trim().length > 0) {
    filterParts.push(t("git.authorEmailsSet", "已指定作者邮箱"));
  }
  const gitFilterSummary = t("git.filters", "筛选：") + filterParts.join(" · ");
  // A scan target must be a real, absolute path before scanning is allowed.
  const scanProblem = scanDirProblem(scanDir);
  const scanBlocked = scanProblem.length > 0;
  return (
    <>
      <section className="dsdr-card dsdr-datasource-tabs">
        <div className="dsdr-card-head">
          <div>
            <div className="dsdr-title-with-info">
              <div className="dsdr-card-title">
                {t("datasource.title", "数据源配置")}
              </div>
              <InfoDot
                text={t(
                  "datasource.desc",
                  "生成日报的内容来源，可以是 Git 仓库或本地文档。",
                )}
              />
            </div>
          </div>
          <div className="dsdr-actions dsdr-datasource-actions">
            <GroupPicker
              groups={groups}
              activeGroup={activeGroup}
              editing={groupEditing}
              draftName={groupDraft}
              setDraftName={setGroupDraft}
              onChoose={chooseGroup}
              onSubmit={submitGroup}
              onCancel={cancelGroupEdit}
              t={t}
            />
            <button
              type="button"
              className="dsdr-btn dsdr-btn-with-icon"
              onClick={testSources}
              disabled={testingSources}
            >
              <TestIcon size={14} />
              <span>
                {testingSources
                  ? t("test.testing", "测试中…")
                  : t("test.button", "测试数据源")}
              </span>
            </button>
          </div>
        </div>
        <div className="dsdr-tabs-row">
          <div className="dsdr-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={dataSourceTab === "git"}
            className={
              "dsdr-tab" + (dataSourceTab === "git" ? " is-active" : "")
            }
            onClick={() => setDataSourceTab("git")}
          >
            {t("datasource.git", "Git 仓库")}
            <span className="dsdr-tab-count">
              {String(settings.git.length)}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={dataSourceTab === "docs"}
            className={
              "dsdr-tab" + (dataSourceTab === "docs" ? " is-active" : "")
            }
            onClick={() => setDataSourceTab("docs")}
          >
            {t("datasource.docs", "本地文档")}
            <span className="dsdr-tab-count">
              {String(settings.docs.length)}
            </span>
          </button>
          </div>
          <div className="dsdr-actions dsdr-tabs-actions">
            {dataSourceTab === "git" ? (
              <div className="dsdr-split dsdr-batch-split">
                <button
                  type="button"
                  className="dsdr-btn dsdr-btn-with-icon"
                  onClick={() => {
                    const next = !gitBatchOpen;
                    setGitBatchOpen(next);
                    if (next && !showScan) toggleScan();
                  }}
                  aria-expanded={gitBatchOpen}
                >
                  <ListIcon size={14} />
                  <span>{t("git.batch", "批量添加")}</span>
                </button>
                <button
                  type="button"
                  className="dsdr-btn dsdr-split-toggle"
                  onClick={() => setBatchMenuOpen(!batchMenuOpen)}
                  aria-haspopup="menu"
                  aria-expanded={batchMenuOpen}
                  aria-label={t("git.more", "更多批量操作")}
                >
                  <ChevronIcon size={12} />
                </button>
                {batchMenuOpen ? (
                  <div className="dsdr-menu" role="menu">
                    <button
                      type="button"
                      role="menuitem"
                      className="dsdr-menu-item dsdr-menu-item-start"
                      onClick={() => {
                        setBatchMenuOpen(false);
                        exitGitSelect();
                        setGitBatchOpen(true);
                        if (!showScan) toggleScan();
                      }}
                    >
                      <ListIcon size={14} />
                      <span>{t("git.batch", "批量添加")}</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="dsdr-menu-item dsdr-menu-item-start dsdr-menu-item-danger"
                      onClick={() => {
                        setBatchMenuOpen(false);
                        setGitBatchOpen(false);
                        setGitSelectMode(true);
                      }}
                    >
                      <TrashIcon size={14} />
                      <span>{t("git.batchDelete", "批量删除")}</span>
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              <button
                type="button"
                className="dsdr-btn dsdr-btn-with-icon"
                onClick={addDoc}
              >
                <PlusIcon size={14} />
                <span>{t("docs.add", "添加文档/目录")}</span>
              </button>
            )}
          </div>
        </div>
        {testError ? <div className="dsdr-error">{testError}</div> : null}
        {testResults && testResults.length > 0 ? (
          <div className="dsdr-test-results">
            {testResults.map((source, index) => (
              <div className="dsdr-row" key={String(index)}>
                <span className={"dsdr-dot " + (source.status || "ok")} />
                <div>
                  <span className="dsdr-source-name">
                    {source.label || source.location || "—"}
                  </span>
                  <span className="dsdr-source-meta">
                    {" · " +
                      (source.status === "error"
                        ? t("status.error", "失败")
                        : t("test.ok", "正常"))}
                  </span>
                  <div className="dsdr-source-meta">{source.message || ""}</div>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </section>
      <section
        className="dsdr-card dsdr-datasource-panel"
        style={{
          display: dataSourceTab === "git" ? undefined : "none",
        }}
      >

        {gitBatchOpen ? (
          <div className="dsdr-batch">
            <div className="dsdr-scan">
              <div className="dsdr-scan-title">
                {t("scan.title", "从目录扫描")}
              </div>
              <div className="dsdr-card-desc">
                {t(
                  "scan.desc",
                  "扫描目录下最多 6 层的 Git 仓库，已存在的会自动跳过。",
                )}
              </div>
              <div className="dsdr-scan-row">
                <div className="dsdr-field">
                  <label className="dsdr-label" htmlFor="dsdr-scan-dir">
                    {t("scan.placeholder", "要扫描的目录，例如 E:\\sunline\\SBG")}
                  </label>
                  <input
                    id="dsdr-scan-dir"
                    className="dsdr-input"
                    value={scanDir}
                    placeholder={t(
                      "scan.placeholder",
                      "要扫描的目录，例如 E:\\sunline\\SBG",
                    )}
                    onChange={(event) => setScanDir(event.target.value)}
                  />
                </div>
                <div className="dsdr-actions">
                  <button
                    type="button"
                    className="dsdr-btn dsdr-btn-with-icon"
                    onClick={pickScanDirectory}
                    disabled={scanning}
                  >
                    <FolderIcon size={14} />
                    <span>{t("scan.pick", "选择目录")}</span>
                  </button>
                  <button
                    type="button"
                    className="dsdr-btn dsdr-btn-primary dsdr-btn-with-icon"
                    onClick={scanAndAdd}
                    disabled={scanning || scanBlocked}
                    title={
                      scanBlocked
                        ? t("scan.invalidPath", "请填写完整路径，例如 E:\\sunline\\SBG")
                        : undefined
                    }
                  >
                    <ScanIcon size={14} />
                    <span>
                      {scanning
                        ? t("scan.scanning", "正在扫描…")
                        : t("scan.scan", "扫描并添加")}
                    </span>
                  </button>
                </div>
              </div>
              {scanError ? <div className="dsdr-error">{scanError}</div> : null}
              {!scanError && scanProblem === "chars" ? (
                <div className="dsdr-error">
                  {t(
                    "scan.invalidChars",
                    "路径含有 Windows 不允许的字符：< > \" | ? * 或多余的冒号。",
                  )}
                </div>
              ) : null}
              {!scanError && scanProblem === "relative" ? (
                <div className="dsdr-error">
                  {t(
                    "scan.invalidPath",
                    "请填写完整路径，例如 E:\\sunline\\SBG",
                  )}
                </div>
              ) : null}
              {scanMessage ? (
                <div className="dsdr-hint dsdr-ok">{scanMessage}</div>
              ) : null}
            </div>
            {gitManualOpen ? (
              <div className="dsdr-batch-manual">
                <div className="dsdr-hint">
                  {t(
                    "git.batchHint",
                    "每行一个仓库：地址 | 分支 | 标签；分支和标签可省略，以 # 开头的行会被忽略。",
                  )}
                </div>
                <textarea
                  className="dsdr-textarea"
                  rows={5}
                  value={gitBatchText}
                  onChange={(event) => setGitBatchText(event.target.value)}
                  placeholder={"E:\\repo | main | 主仓\nhttps://github.com/org/repo"}
                  aria-label={t("git.batchInput", "批量输入仓库")}
                />
                <div className="dsdr-actions">
                  <button
                    type="button"
                    className="dsdr-btn dsdr-btn-primary dsdr-btn-with-icon"
                    onClick={() => addGitBatch(gitBatchText)}
                  >
                    <CheckIcon size={14} />
                    <span>{t("git.batchConfirm", "确认添加")}</span>
                  </button>
                  <button
                    type="button"
                    className="dsdr-btn dsdr-btn-with-icon"
                    onClick={() => setGitManualOpen(false)}
                  >
                    <CloseIcon size={14} />
                    <span>{t("confirm.cancel", "取消")}</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="dsdr-link-btn dsdr-batch-toggle"
                onClick={() => setGitManualOpen(true)}
              >
                {t("git.batchLink", "或手动粘贴仓库列表")}
              </button>
            )}
          </div>
        ) : null}
        {gitSelectMode ? (
          <div className="dsdr-select-bar">
            <label className="dsdr-check">
              <input
                type="checkbox"
                checked={
                  settings.git.length > 0 &&
                  selectedGitKeys.length === settings.git.length
                }
                onChange={selectAllGit}
                aria-label={t("batch.selectAll", "全选")}
              />
              <span>{t("batch.selectAll", "全选")}</span>
            </label>
            <span className="dsdr-hint">
              {t("batch.selected", "已选") + " " + selectedGitKeys.length}
            </span>
            <div className="dsdr-actions">
              <button
                type="button"
                className="dsdr-btn dsdr-btn-danger dsdr-btn-with-icon"
                onClick={removeSelectedGit}
                disabled={selectedGitKeys.length === 0}
              >
                <TrashIcon size={14} />
                <span>{t("batch.remove", "删除所选")}</span>
              </button>
              <button
                type="button"
                className="dsdr-btn dsdr-btn-with-icon"
                onClick={exitGitSelect}
              >
                <CloseIcon size={14} />
                <span>{t("confirm.cancel", "取消")}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="dsdr-filter-summary">
            <span>{gitFilterSummary}</span>
            <button
              type="button"
              className="dsdr-link-btn"
              onClick={() => setFiltersOpen(!filtersOpen)}
              aria-expanded={filtersOpen}
            >
              {filtersOpen
                ? t("filters.collapse", "收起")
                : t("filters.expand", "调整")}
            </button>
          </div>
        )}
        {filtersOpen ? (
          <div className="dsdr-filter-row">
              <label className="dsdr-check">
              <input
                type="checkbox"
                checked={settings.mineOnly !== false}
                onChange={async (event) => {
                  const nextChecked = event.target.checked;
                  if (!nextChecked && settings.mineOnly !== false) {
                    const accepted = await confirm({
                      title: t("confirm.mineOnly.title", "统计全部作者的提交？"),
                      message: t(
                        "confirm.mineOnly.message",
                        "取消后日报会包含所有作者的提交，提交量可能明显增加。",
                      ),
                      confirmLabel: t("confirm.mineOnly.confirm", "取消勾选"),
                      cancelLabel: t("confirm.cancel", "取消"),
                    });
                    if (!accepted) return;
                  }
                  setSettings((previous) => ({
                    ...previous,
                    mineOnly: nextChecked,
                  }));
                }}
              />
              <span>{t("git.mine", "仅统计我的提交")}</span>
            </label>
            <label className="dsdr-check">
              <input
                type="checkbox"
                checked={settings.excludeMerges !== false}
                onChange={(event) =>
                  setSettings((previous) => ({
                    ...previous,
                    excludeMerges: event.target.checked,
                  }))
                }
              />
              <span>{t("git.excludeMerges", "排除 merge commit")}</span>
            </label>
            {settings.mineOnly !== false ? (
              <div className="dsdr-field dsdr-filter-author">
                <label className="dsdr-label" htmlFor="dsdr-author-emails">
                  {t("git.authorEmails", "作者邮箱（可选）")}
                </label>
                <input
                  id="dsdr-author-emails"
                  className="dsdr-input"
                  value={settings.authorEmails || ""}
                  placeholder={t(
                    "git.authorEmailsHint",
                    "留空自动读取各仓库 git config；多个邮箱用逗号分隔",
                  )}
                  onChange={(event) =>
                    setSettings((previous) => ({
                      ...previous,
                      authorEmails: event.target.value,
                    }))
                  }
                />
              </div>
            ) : null}
            </div>
        ) : null}
        <div className={"dsdr-table" + (gitSelectMode ? " is-selecting" : "")}>
          <div className="dsdr-repo-row dsdr-repo-head" aria-hidden="true">
            {gitSelectMode ? <span /> : null}
            <span>{t("git.location", "仓库地址或本地路径")}</span>
            <span>{t("git.branch", "分支")}</span>
            <span />
          </div>
        {settings.git.length === 0 ? (
          <div className="dsdr-empty">
            {t("git.empty", "还没有 Git 仓库。")}
          </div>
        ) : (
          settings.git.map((item, index) => (
            <div className="dsdr-repo-row" key={item._key}>
              {gitSelectMode ? (
                <input
                  type="checkbox"
                  className="dsdr-row-pick"
                  checked={selectedGitKeys.includes(item._key)}
                  onChange={() => toggleGitSelected(item._key)}
                  aria-label={t("batch.pickRow", "选择这一行")}
                />
              ) : null}
              <input
                className="dsdr-input"
                value={item.location}
                aria-label={t("git.location", "仓库地址或本地路径")}
                placeholder={t(
                  "git.placeholder",
                  "https://…/repo.git 或 D:\\code\\repo",
                )}
                onChange={(event) =>
                  updateGit(index, {
                    location: event.target.value,
                  })
                }
              />
              <input
                className="dsdr-input"
                value={item.branch}
                aria-label={t("git.branch", "分支")}
                placeholder="main"
                onChange={(event) =>
                  updateGit(index, {
                    branch: event.target.value,
                  })
                }
              />
              <button
                type="button"
                className="dsdr-btn dsdr-btn-danger dsdr-icon-btn"
                title={t("remove", "移除")}
                aria-label={t("remove", "移除")}
                onClick={() => removeGit(index)}
              >
                <TrashIcon size={13} />
              </button>
            </div>
          ))
        )}
        </div>
        <button type="button" className="dsdr-add-row" onClick={addGit}>
          <PlusIcon size={14} />
          <span>{t("git.add", "添加仓库")}</span>
        </button>
      </section>
      <section
        className="dsdr-card dsdr-datasource-panel"
        style={{
          display: dataSourceTab === "docs" ? undefined : "none",
        }}
      >
        {settings.docs.length === 0 ? (
          <div className="dsdr-empty">
            {t("docs.empty", "还没有本地文档。")}
          </div>
        ) : (
          settings.docs.map((item, index) => (
            <div className="dsdr-source dsdr-source-docs" key={item._key}>
              <div className="dsdr-field">
                <label className="dsdr-label">
                  {t("docs.location", "文件或目录路径")}
                </label>
                <input
                  className="dsdr-input"
                  value={item.location}
                  placeholder={t("docs.placeholder", "C:\\notes 或 ./docs")}
                  onChange={(event) =>
                    updateDoc(index, {
                      location: event.target.value,
                    })
                  }
                />
              </div>
              <div className="dsdr-field">
                <label className="dsdr-label">
                  {t("docs.label", "显示名称（可选）")}
                </label>
                <input
                  className="dsdr-input"
                  value={item.label}
                  placeholder={t("optional", "可选")}
                  onChange={(event) =>
                    updateDoc(index, {
                      label: event.target.value,
                    })
                  }
                />
              </div>
              <button
                type="button"
                className="dsdr-btn dsdr-btn-danger dsdr-icon-btn"
                title={t("remove", "移除")}
                aria-label={t("remove", "移除")}
                onClick={() => removeDoc(index)}
              >
                <TrashIcon size={13} />
              </button>
            </div>
          ))
        )}
      </section>
    </>
  );
}






