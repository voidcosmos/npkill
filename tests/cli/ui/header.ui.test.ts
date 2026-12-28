import { jest } from '@jest/globals';
import { DEFAULT_CONFIG } from '../../../src/constants/main.constants.js';
import { MENU_BAR } from '../../../src/constants/messages.constants.js';

const originalForceColor = process.env.FORCE_COLOR;
process.env.FORCE_COLOR = '1';

const stdoutWriteMock = jest.fn();
const originalProcess = process;
const mockProcess = () => {
  global.process = {
    ...originalProcess,
    stdout: {
      write: stdoutWriteMock,
      rows: 30,
      columns: 80,
    } as unknown as NodeJS.WriteStream & { fd: 1 },
  };
};

const { default: pc } = await import('picocolors');
const { HeaderUi } =
  await import('../../../src/cli/ui/components/header/header.ui.js');

describe('HeaderUi', () => {
  beforeEach(() => {
    mockProcess();
    stdoutWriteMock.mockClear();
  });

  afterEach(() => {
    global.process = originalProcess;
  });

  afterAll(() => {
    if (originalForceColor === undefined) {
      delete process.env.FORCE_COLOR;
    } else {
      process.env.FORCE_COLOR = originalForceColor;
    }
  });

  it('uses high-contrast black text for inactive menu bar items on the yellow bar', () => {
    const headerUi = new HeaderUi({ ...DEFAULT_CONFIG });
    stdoutWriteMock.mockClear();

    headerUi.render();

    const output = stdoutWriteMock.mock.calls.map(([chunk]) => chunk).join('');

    expect(output).toContain(
      pc.bgYellow(pc.black(pc.bold(pc.underline(MENU_BAR.DELETE)))),
    );
    expect(output).toContain(pc.bgYellow(pc.black(MENU_BAR.HELP)));
    expect(output).toContain(pc.bgYellow(pc.black(MENU_BAR.OPTIONS)));
    expect(output).toContain(pc.bgYellow(pc.black(MENU_BAR.INFO)));
    expect(output).not.toContain(pc.bgYellow(pc.gray(MENU_BAR.HELP)));
    expect(output).not.toContain(pc.bgYellow(pc.gray(MENU_BAR.OPTIONS)));
    expect(output).not.toContain(pc.bgYellow(pc.gray(MENU_BAR.INFO)));
  });
});
