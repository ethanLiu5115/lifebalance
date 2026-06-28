import { useState } from 'react';
import { Layout } from './components/Layout';
import { Button } from './components/common/Button';
import { Card, CardHeader, CardBody, CardFooter } from './components/common/Card';
import { Modal } from './components/common/Modal';
import { ProgressBar } from './components/common/ProgressBar';
import type { TabId } from './components/Layout/BottomNav';

function Example() {
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [progress, setProgress] = useState(65);

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerTitle="LifeBalance"
      headerLeft={<span className="text-sm text-gray-500">👋 你好</span>}
      headerRight={
        <Button variant="secondary" size="sm">
          设置
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Title Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">基础组件示例</h2>
          <p className="text-gray-600">展示所有基础组件的用法和样式</p>
        </div>

        {/* Button Section */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Button 按钮</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              {/* Variants */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">颜色变体</p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="success">Success</Button>
                  <Button variant="warning">Warning</Button>
                  <Button variant="danger">Danger</Button>
                </div>
              </div>

              {/* Sizes */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">尺寸</p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm">Small</Button>
                  <Button size="md">Medium</Button>
                  <Button size="lg">Large</Button>
                </div>
              </div>

              {/* Loading State */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">加载状态</p>
                <div className="flex flex-wrap gap-2">
                  <Button loading>Loading</Button>
                  <Button loading variant="secondary">
                    Loading
                  </Button>
                  <Button disabled>Disabled</Button>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Card Section */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Card 卡片</h3>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600">
              这是一个基础卡片组件，支持 header、body 和 footer 三个部分。
              可以用于展示内容和分组信息。
            </p>
          </CardBody>
          <CardFooter>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm">
                取消
              </Button>
              <Button size="sm">确认</Button>
            </div>
          </CardFooter>
        </Card>

        {/* ProgressBar Section */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">ProgressBar 进度条</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              {/* Basic */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">基础用法</p>
                <ProgressBar value={progress} showLabel />
              </div>

              {/* Variants */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">颜色变体</p>
                <div className="space-y-2">
                  <ProgressBar value={80} variant="primary" />
                  <ProgressBar value={60} variant="success" />
                  <ProgressBar value={40} variant="warning" />
                  <ProgressBar value={20} variant="danger" />
                </div>
              </div>

              {/* Sizes */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">尺寸</p>
                <div className="space-y-2">
                  <ProgressBar value={75} size="sm" />
                  <ProgressBar value={75} size="md" />
                  <ProgressBar value={75} size="lg" />
                </div>
              </div>

              {/* Controls */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">交互控制</p>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => setProgress((p) => Math.max(0, p - 10))}>
                    减少
                  </Button>
                  <Button size="sm" onClick={() => setProgress((p) => Math.min(100, p + 10))}>
                    增加
                  </Button>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Modal Section */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Modal 弹窗</h3>
          </CardHeader>
          <CardBody>
            <p className="text-gray-600 mb-4">点击按钮打开弹窗，支持点击背景、ESC 键关闭。</p>
            <Button onClick={() => setIsModalOpen(true)}>打开弹窗</Button>
          </CardBody>
        </Card>

        {/* Category Colors */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">主题颜色</h3>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-job-primary" />
                <span className="text-sm text-gray-700">求职 (Job)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-worldcup-watch" />
                <span className="text-sm text-gray-700">观赛 (World Cup)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-sleep-primary" />
                <span className="text-sm text-gray-700">睡眠 (Sleep)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-fitness-primary" />
                <span className="text-sm text-gray-700">健身 (Fitness)</span>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Spacer for bottom nav */}
        <div className="h-20" />
      </div>

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="示例弹窗">
        <div className="space-y-4">
          <p className="text-gray-600">这是一个基础弹窗组件，支持以下特性：</p>
          <ul className="list-disc list-inside space-y-2 text-gray-600">
            <li>点击背景关闭</li>
            <li>ESC 键关闭</li>
            <li>自定义标题</li>
            <li>不同尺寸（sm, md, lg）</li>
            <li>可访问性支持</li>
          </ul>
          <div className="flex justify-end pt-4">
            <Button onClick={() => setIsModalOpen(false)}>关闭</Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}

export default Example;
