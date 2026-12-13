import { jest } from '@jest/globals';
import { CliScanFoundTarget } from '../../../src/cli/interfaces/stats.interface.js';
import { DEFAULT_CONFIG } from '../../../src/constants/main.constants.js';

const stdoutWriteMock = jest.fn();

const originalProcess = process;
const mockProcess = (columns: number, rows = 30) => {
  global.process = {
    ...originalProcess,
    stdout: {
      write: stdoutWriteMock,
      rows,
      columns,
    } as unknown as NodeJS.WriteStream & { fd: 1 },
  };
};

const { ResultDetailsUi } =
  await import('../../../src/cli/ui/components/result-details.ui.js');

describe('ResultDetailsUi', () => {
  afterEach(() => {
    global.process = originalProcess;
    jest.clearAllMocks();
  });

  it('renders without RangeError on very narrow terminals', () => {
    mockProcess(2);

    const target: CliScanFoundTarget = {
      path: '/workspace/app/node_modules',
      size: 1.5,
      modificationTime: 0,
      status: 'live',
      riskAnalysis: { isSensitive: false },
    };

    const detailsUi = new ResultDetailsUi(target, DEFAULT_CONFIG);

    expect(() => detailsUi.render()).not.toThrow();
  });
});
