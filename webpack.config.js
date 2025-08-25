const path = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = (env, argv) => {
  const isDevelopment = argv.mode === 'development';

  return {
    entry: {
      'popup': './src/popup/popup.js',
      'options': './src/options/options.js',
      'content-script': './src/content/content-script.js',
      'service-worker': './src/background/service-worker.js'
    },
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'src/[name]/[name].js',
      clean: true,
    },
    module: {
      rules: [
        {
          test: /\.js$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: ['@babel/preset-env']
            }
          }
        },
        {
          test: /\.css$/,
          use: [
            isDevelopment ? 'style-loader' : MiniCssExtractPlugin.loader,
            'css-loader'
          ]
        },
        {
          test: /\.(png|jpg|jpeg|gif|svg)$/,
          type: 'asset/resource',
          generator: {
            filename: 'src/assets/[name][ext]'
          }
        }
      ]
    },
    plugins: [
      new MiniCssExtractPlugin({
        filename: 'src/[name]/[name].css'
      }),
      new HtmlWebpackPlugin({
        template: './src/popup/popup.html',
        filename: 'src/popup/popup.html',
        chunks: ['popup']
      }),
      new HtmlWebpackPlugin({
        template: './src/options/options.html',
        filename: 'src/options/options.html',
        chunks: ['options']
      }),
      new CopyWebpackPlugin({
        patterns: [
          {
            from: 'manifest.json',
            to: 'manifest.json'
          },
          {
            from: 'src/assets',
            to: 'src/assets',
            noErrorOnMissing: true
          },
          {
            from: 'src/ui/styles',
            to: 'src/ui/styles',
            noErrorOnMissing: true
          },
          {
            from: 'src/content/content-script.css',
            to: 'src/content-script/content-script.css',
            noErrorOnMissing: true
          },
          {
            from: 'src/options/options.css',
            to: 'src/options/options.css',
            noErrorOnMissing: true
          },
          {
            from: 'src/popup/popup.css',
            to: 'src/popup/popup.css',
            noErrorOnMissing: true
          }
        ]
      })
    ],
    devtool: isDevelopment ? 'cheap-module-source-map' : false,
    mode: argv.mode || 'development'
  };
};